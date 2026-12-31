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

type Screen = "form" | "ineligible" | "closed" | "applied";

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
    if (steps[step].id === "verification" && failedEligibility(getValues()).length) return setScreen("ineligible");
    if (steps[step].fields.some((f) => f.name === "email")) {
      setBusy(true);
      const applied = await hasApplied(getValues(), steps[step].fields.map((f) => f.name));
      setBusy(false);
      if (applied) return setScreen("applied");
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
    if (body.error === "already_applied") return setScreen("applied");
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
    <div className="relative overflow-clip bg-ink-deep">
    <div aria-hidden className="glow absolute -right-60 -top-80 size-[48rem]" />
    <div className="relative mx-auto w-full max-w-3xl px-4 py-10 sm:px-5 sm:py-16">
      <h1 className="kicker justify-center">Apply to the {campaign.name}</h1>
      <div className="mb-6 mt-6">
        <div className="mb-3 flex justify-between gap-4 text-sm">
          <span className="font-medium">Step {step + 1} of {TOTAL}</span>
          <span className="truncate text-soft">{step < REVIEW ? `Next: ${steps[step + 1]?.title ?? "Review"}` : "Last step"}</span>
        </div>
        <div
          role="progressbar" aria-label="Application progress" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step + 1}
          aria-valuetext={`Step ${step + 1} of ${TOTAL}: ${title}`} className="flex gap-1.5"
        >
          {Array.from({ length: TOTAL }, (_, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
              <span className={`block h-full origin-left bg-brand transition-transform duration-700 ease-out ${i <= step ? "" : "scale-x-0"}`} />
            </span>
          ))}
        </div>
      </div>

      <form noValidate className="relative overflow-x-clip rounded-3xl border border-line bg-surface p-5 sm:p-10" onSubmit={(e) => void handleSubmit(step === REVIEW ? submit : next)(e)}>
        {/* No entrance on the first screen: it would delay the largest paint. */}
        <div key={step} className={reached > 0 ? "step-in" : undefined} style={{ "--from": forward ? "1.75rem" : "-1.75rem" } as CSSProperties}>
          <h2 ref={heading} tabIndex={-1} className="text-4xl font-bold tracking-[-0.05em] outline-none sm:text-5xl">{title}</h2>
          <p className="mb-9 mt-2 text-lg text-soft">
            {current?.intro ?? "Check your answers. You can change any section before you submit."}
          </p>
          {current ? (
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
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

        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-line pt-8 sm:flex-row sm:justify-between">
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

/** True only when the server is sure; a failed check never blocks the applicant. */
async function hasApplied(v: Values, names: string[]): Promise<boolean> {
  try {
    const res = await fetch("/api/applications/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(names.map((n) => [n, v[n]]))),
      signal: AbortSignal.timeout(6000),
    });
    return res.ok && (await res.json()).applied === true;
  } catch {
    return false;
  }
}

function Review({ values, onEdit }: { values: Values; onEdit: (step: number) => void }) {
  return (
    <div className="space-y-4">
      {steps.map((s, i) => {
        const rows = s.fields.map((f) => [f.label, displayValue(f, values)] as const).filter((r) => r[1] !== null);
        return (
          <section key={s.id} aria-labelledby={`review-${s.id}`} className="rounded-2xl border border-line bg-white/[0.03] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <h3 id={`review-${s.id}`} className="text-lg font-semibold">{s.title}</h3>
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
            I accept the <Link className="link" href="/terms" target="_blank">Terms of Service</Link> and{" "}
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
  hasProof: "Only registered businesses can apply.",
  hasDomain: "Selected businesses need their own domain name.",
  canProvideContent: "We need your business information, content and images to build the website.",
};

const TITLES: Record<Exclude<Screen, "form">, string> = {
  closed: "Applications are closed right now",
  ineligible: "Sorry, you can’t apply with these answers",
  applied: "You’ve already applied",
};

function Stopped({ screen, values, onBack }: { screen: Exclude<Screen, "form">; values: Values; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="step-in mx-auto min-h-[60vh] w-full max-w-3xl px-5 py-16 sm:py-24">
      <h1 ref={heading} tabIndex={-1} className="section-title outline-none">
        {TITLES[screen]}
      </h1>
      {screen === "applied" ? (
        <p className="mt-4 max-w-xl text-lg text-soft">
          Each business can apply once, and we already have an application with these details. There&rsquo;s nothing more to
          do. To correct something in it, write to <a className="link" href={`mailto:${company.email}`}>{company.email}</a>.
        </p>
      ) : screen === "closed" ? (
        <p className="mt-4 max-w-xl text-lg text-soft">Thank you for your interest. You can still talk to us about a website for your business.</p>
      ) : (
        <>
          <p className="mt-4 max-w-xl text-lg text-soft">
            Thank you for checking. Based on your answers, we can&rsquo;t accept an application at the moment:
          </p>
          <ul className="mt-6 list-disc space-y-2 pl-5 marker:text-brand">
            {failedEligibility(values).map((k) => <li key={k}>{REASONS[k]}</li>)}
          </ul>
          <p className="mt-6 max-w-xl text-soft">If your situation changes, you are welcome to come back. We can also help through our paid services.</p>
        </>
      )}
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <a href={company.servicesUrl} className="btn btn-brand">Explore our services</a>
        <button type="button" onClick={onBack} className="btn btn-ghost">Change my answers</button>
      </div>
    </div>
  );
}
