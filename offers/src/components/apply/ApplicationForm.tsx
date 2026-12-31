"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { campaign, company } from "@/config/campaign";
import { readUtm, track } from "@/lib/analytics";
import {
  TERMS_CONSENT, allFields, declarations, displayValue, isVisible, optionalConsents, steps, type Values,
} from "@/lib/application/fields";
import { eligibilityQuestions, failedEligibility, stepSchemas } from "@/lib/application/schema";
import { FieldControl } from "./FieldControl";
import { Turnstile, captchaKey } from "./Turnstile";

const REVIEW = steps.length;
const TOTAL = steps.length + 1;
const DRAFT = "offers.draft";

const defaults: Values = {
  ...Object.fromEntries(
    allFields.map((f) => [f.name, f.type === "checkboxes" ? [] : f.type === "checkbox" ? false : f.type === "radio" ? null : ""]),
  ),
  ...Object.fromEntries([...declarations, { name: TERMS_CONSENT }, ...optionalConsents].map((d) => [d.name, false])),
  company_fax: "",
};

const MESSAGES: Record<string, string> = {
  closed: "Applications are closed at the moment, so this one was not submitted.",
  rate_limited: "There have been too many attempts from this connection. Please try again in an hour.",
  captcha_failed: "The security check did not complete. Please try it again.",
  invalid: "Some answers need another look. We have taken you to the first one.",
  ineligible: "Based on your eligibility answers, this application cannot be submitted.",
};
const FALLBACK = `We could not submit your application. Your answers are still here, so please try again in a moment. If it keeps failing, write to ${company.email}.`;

type Screen = "form" | "ineligible" | "closed";

export function ApplicationForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [screen, setScreen] = useState<Screen>("form");
  const [forward, setForward] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [attempt, setAttempt] = useState(0);

  const stepRef = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  const finished = useRef(false);
  const session = useRef({ key: "", startedAt: 0 });

  // Only the current screen is validated, using the same schemas as the server.
  const resolver = useCallback<Resolver<Values>>(
    (values, ctx, options) => zodResolver(stepSchemas[stepRef.current])(values, ctx, options) as ReturnType<Resolver<Values>>,
    [],
  );
  const { register, handleSubmit, control, getValues, reset, setError, setFocus, clearErrors, formState } = useForm<Values>({
    defaultValues: defaults, resolver, mode: "onTouched", shouldFocusError: true,
  });
  const { errors } = formState;
  const values = useWatch({ control }) as Values;

  const go = useCallback((to: number) => {
    setForward(to >= stepRef.current);
    stepRef.current = to;
    clearErrors();
    setNotice("");
    setStep(to);
    setReached((r) => Math.max(r, to));
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "center" });
    });
  }, [clearErrors]);

  // Restore an unfinished draft from this browser tab.
  useEffect(() => {
    let draft: { values?: Values; step?: number; key?: string; startedAt?: number } = {};
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT) ?? "{}");
    } catch { /* blocked or corrupt storage: start fresh */ }
    session.current = { key: draft.key ?? crypto.randomUUID(), startedAt: draft.startedAt ?? Date.now() };
    if (draft.values) {
      reset({ ...defaults, ...draft.values });
      const s = Math.min(Math.max(Number(draft.step) || 0, 0), REVIEW);
      stepRef.current = s;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is only readable after hydration
      setStep(s);
      setReached(s);
    }
  }, [reset]);

  useEffect(() => {
    if (finished.current || !session.current.key || !formState.isDirty) return;
    if (!started.current) {
      started.current = true;
      track("application_started");
    }
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify({ values, step, ...session.current }));
    } catch { /* draft is a convenience only */ }
  }, [values, step, formState.isDirty]);

  // Abandonment reports the step reached, never what was typed.
  useEffect(() => {
    const onLeave = () => {
      if (started.current && !finished.current) track("application_abandoned", { step: steps[stepRef.current]?.id ?? "review" });
    };
    window.addEventListener("pagehide", onLeave);
    return () => window.removeEventListener("pagehide", onLeave);
  }, []);

  const next = async () => {
    if (step === 0) {
      const v = getValues();
      const failed = failedEligibility(v);
      setBusy(true);
      const open = await reportEligibility(v);
      setBusy(false);
      track("eligibility_completed", { eligible: failed.length === 0 });
      if (failed.length) return setScreen("ineligible");
      if (!open) return setScreen("closed");
    }
    track("application_step_completed", { step: steps[step].id, step_number: step + 1 });
    go(step + 1);
  };

  const submit = async () => {
    if (captchaKey && !captcha) return setNotice("Please complete the security check first.");
    setBusy(true);
    setNotice("");
    let body: { reference?: string; error?: string; errors?: Record<string, string>; step?: number } = {};
    try {
      const { company_fax, ...answers } = getValues();
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          values: answers, company_fax, idempotencyKey: session.current.key,
          elapsedMs: Date.now() - session.current.startedAt, utm: readUtm(), captchaToken: captcha,
        }),
      });
      body = await res.json();
    } catch { /* handled below: no reference */ }

    if (body.reference) {
      finished.current = true;
      try { sessionStorage.removeItem(DRAFT); } catch { /* nothing stored */ }
      track("application_submitted");
      router.replace("/apply/submitted"); // `busy` stays on so the button cannot be pressed again
      return;
    }
    setBusy(false);
    setCaptcha("");
    setAttempt((n) => n + 1);
    if (body.error === "invalid" && typeof body.step === "number") {
      go(body.step);
      const names = Object.entries(body.errors ?? {});
      names.forEach(([name, message]) => setError(name, { message }));
      if (names[0]) setTimeout(() => setFocus(names[0][0]), 50);
    }
    setNotice(MESSAGES[body.error ?? ""] ?? FALLBACK);
  };

  if (screen !== "form") return <Stopped screen={screen} values={values} onBack={() => setScreen("form")} />;

  const current = steps[step];
  const title = current?.title ?? "Review and declaration";

  return (
    <div className="grid lg:grid-cols-[minmax(20rem,5fr)_8fr]">
      <div className="on-light overflow-hidden bg-brand px-5 py-8 text-ink sm:px-10 lg:sticky lg:top-18 lg:flex lg:h-[calc(100dvh-4.5rem)] lg:flex-col lg:justify-between lg:py-12">
        <div>
          <h1 className="font-semibold">Apply to the {campaign.name}</h1>
          <div
            role="progressbar" aria-label="Application progress" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step + 1}
            aria-valuetext={`Step ${step + 1} of ${TOTAL}: ${title}`}
            className="mt-4 h-3 overflow-hidden rounded-full bg-ink/15"
          >
            <span className="block h-full origin-left rounded-full bg-ink transition-transform duration-500" style={{ transform: `scaleX(${(step + 1) / TOTAL})` }} />
          </div>
          <p className="mt-2 flex justify-between gap-4 text-sm font-semibold">
            <span>Step {step + 1} of {TOTAL}</span>
            <span className="truncate">{step < REVIEW ? `Next: ${steps[step + 1]?.title ?? "Review"}` : "Last step"}</span>
          </p>
        </div>
        <p key={step} aria-hidden className="step-number hidden text-[min(24vw,46vh)] font-extrabold leading-[0.8] tracking-[-0.08em] lg:block">{step + 1}</p>
        <div className="mt-7 lg:mt-0">
          <h2 ref={heading} tabIndex={-1} className="text-[clamp(2.4rem,4.4vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.05em] outline-none">{title}</h2>
          <p className="mt-3 max-w-md text-lg font-medium">
            {current?.intro ?? "Check your answers. You can change any section before you submit."}
          </p>
        </div>
      </div>

      <form noValidate className="min-w-0 overflow-x-clip px-5 py-10 sm:px-10 lg:px-16 lg:py-14" onSubmit={(e) => void handleSubmit(step === REVIEW ? submit : next)(e)}>
        <div key={step} className="step-in max-w-3xl" style={{ "--from": forward ? "3rem" : "-3rem" } as CSSProperties}>
          {current ? (
            <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2">
              {current.fields.filter((f) => isVisible(f, values)).map((f) => (
                <FieldControl key={f.name} field={f} register={register} errors={errors} />
              ))}
            </div>
          ) : (
            <>
              <Review values={values} onEdit={go} />
              <Declarations register={register} errors={errors} />
              {captchaKey && <div className="mt-8"><Turnstile attempt={attempt} onToken={setCaptcha} /></div>}
            </>
          )}
        </div>

        {/* Honeypot: hidden from people and assistive technology, tempting to bots. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
          <label>Leave this empty<input type="text" tabIndex={-1} autoComplete="off" {...register("company_fax")} /></label>
        </div>

        <div aria-live="assertive">
          {notice && <p className="mt-8 rounded-xl border border-danger/60 bg-danger/10 p-4">{notice}</p>}
        </div>

        <div className="mt-12 flex max-w-3xl flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {step > 0 ? (
            <button type="button" disabled={busy} className="btn btn-ghost" onClick={() => go(step - 1)}>Back</button>
          ) : <span />}
          <div className="flex flex-col gap-3 sm:flex-row">
            {step > 0 && step < REVIEW && reached === REVIEW && (
              <button type="button" className="btn btn-ghost" onClick={(e) => void handleSubmit(() => go(REVIEW))(e)}>Save and return to review</button>
            )}
            <button type="submit" disabled={busy} className="btn btn-brand">
              {step === REVIEW ? (busy ? "Submitting…" : "Apply for a Free Website") : busy ? "Checking…" : step === 0 ? "Check eligibility" : "Continue"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

/** Resolves false only when the server says applications are closed. */
async function reportEligibility(v: Values): Promise<boolean> {
  try {
    const res = await fetch("/api/eligibility", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(eligibilityQuestions.map((q) => [q.name, v[q.name]]))),
      signal: AbortSignal.timeout(6000),
    });
    return res.ok ? (await res.json()).open !== false : true;
  } catch {
    return true;
  }
}

function Review({ values, onEdit }: { values: Values; onEdit: (step: number) => void }) {
  return (
    <div className="space-y-4">
      {steps.map((s, i) => {
        const rows = s.fields.map((f) => [f.label, displayValue(f, values)] as const).filter((r) => r[1] !== null);
        return (
          <section key={s.id} aria-labelledby={`review-${s.id}`} className="rounded-3xl bg-surface p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <h3 id={`review-${s.id}`} className="text-2xl font-bold tracking-tight">{s.title}</h3>
              <button type="button" className="link min-h-11 px-2" onClick={() => onEdit(i)}>
                Edit<span className="sr-only"> {s.title}</span>
              </button>
            </div>
            {rows.length ? (
              <dl className="mt-2 divide-y divide-line">
                {rows.map(([label, value]) => (
                  <div key={label} className="grid gap-1 py-3 sm:grid-cols-[2fr_3fr] sm:gap-6">
                    <dt className="text-soft">{label}</dt>
                    <dd className="whitespace-pre-line wrap-anywhere">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : <p className="mt-2 text-soft">Nothing added.</p>}
          </section>
        );
      })}
    </div>
  );
}

function Declarations({ register, errors }: Pick<Parameters<typeof FieldControl>[0], "register" | "errors">) {
  const box = (name: string, label: React.ReactNode) => {
    const error = errors[name]?.message as string | undefined;
    return (
      <div key={name}>
        <label className="flex min-h-11 items-start gap-3 py-2.5">
          <input
            type="checkbox" className="mt-0.5 size-5 shrink-0 accent-brand"
            aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined} {...register(name)}
          />
          <span>{label}</span>
        </label>
        {error && <p id={`${name}-error`} className="pb-2 pl-8 text-sm font-medium text-danger">{error}</p>}
      </div>
    );
  };
  return (
    <>
      <fieldset className="mt-10">
        <legend className="mb-2 text-xl font-semibold">Please confirm</legend>
        {declarations.map((d) => box(d.name, d.label))}
        {box(TERMS_CONSENT, (
          <>
            I accept the <Link className="link" href="/terms" target="_blank">Terms and Conditions</Link> and{" "}
            <Link className="link" href="/privacy" target="_blank">Privacy Policy</Link>.
          </>
        ))}
      </fieldset>
      <fieldset className="mt-8">
        <legend className="mb-2 text-xl font-semibold">Your choice</legend>
        <p className="text-soft">Optional. Neither affects your application.</p>
        {optionalConsents.map((d) => box(d.name, d.label))}
      </fieldset>
    </>
  );
}

const REASONS: Record<string, string> = {
  operational: "The business needs to be operating today.",
  authorized: "The application has to come from the owner or an authorised decision-maker.",
  hasProof: "We need business registration or other legitimate business proof.",
  hasDomain: "Selected businesses need their own domain name.",
  canProvideContent: "We need your business information, content and images to build the website.",
};

function Stopped({ screen, values, onBack }: { screen: Screen; values: Values; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="on-light min-h-[calc(100dvh-4.5rem)] bg-brand text-ink">
    <div className="wrap step-in py-14 sm:py-24">
      <h1 ref={heading} tabIndex={-1} className="section-title max-w-4xl outline-none">
        {screen === "closed" ? "Applications are closed right now" : "This program isn’t the right fit just yet"}
      </h1>
      {screen === "closed" ? (
        <p className="mt-4 max-w-xl text-lg">Thank you for your interest. You can still talk to us about a website for your business.</p>
      ) : (
        <>
          <p className="mt-4 max-w-xl text-lg">
            Thank you for checking. Based on your answers, we can&rsquo;t accept an application at the moment:
          </p>
          <ul className="mt-6 list-disc space-y-2 pl-5 font-semibold">
            {failedEligibility(values).map((k) => <li key={k}>{REASONS[k]}</li>)}
          </ul>
          <p className="mt-6 max-w-xl">If your situation changes, you are welcome to come back. We can also help through our paid services.</p>
        </>
      )}
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <a href={company.servicesUrl} className="btn btn-ink">Explore our services</a>
        <button type="button" onClick={onBack} className="btn border-2 border-ink hover:bg-ink hover:text-white">Change my answers</button>
      </div>
    </div>
    </div>
  );
}
