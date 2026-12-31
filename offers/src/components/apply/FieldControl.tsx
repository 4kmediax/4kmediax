"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { Field, Values } from "@/lib/application/fields";

const input =
  "w-full min-h-13 rounded-xl border bg-white/5 px-4 py-3 text-base transition-colors [&_option]:bg-ink-deep text-white placeholder:text-white/40 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40";

type Props = { field: Field; register: UseFormRegister<Values>; errors: FieldErrors<Values> };

export function FieldControl({ field: f, register, errors }: Props) {
  const error = errors[f.name]?.message as string | undefined;
  const hintId = `${f.name}-hint`;
  const errorId = `${f.name}-error`;
  const describedBy = [f.hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;
  const aria = { "aria-invalid": error ? true : undefined, "aria-describedby": describedBy };
  const border = error ? "border-danger" : "border-white/25";

  const labelText = (
    <>
      {f.label}
      {f.optional && f.type !== "checkbox" && <span className="font-normal text-soft"> (optional)</span>}
    </>
  );
  const notes = (
    <>
      {f.hint && <p id={hintId} className="mt-1 text-sm text-soft">{f.hint}</p>}
    </>
  );
  const errorNote = error && (
    <p id={errorId} className="mt-2 text-sm font-medium text-danger">{error}</p>
  );

  if (f.type === "checkbox") {
    return (
      <div className="sm:col-span-2">
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="size-5 shrink-0 accent-brand" {...register(f.name)} {...aria} />
          {f.label}
        </label>
        {errorNote}
      </div>
    );
  }

  if (f.type === "radio" || f.type === "checkboxes") {
    const type = f.type === "radio" ? "radio" : "checkbox";
    return (
      <fieldset className="min-w-0 sm:col-span-2" aria-describedby={describedBy}>
        <legend className="font-medium">{labelText}</legend>
        {notes}
        <div className="mt-3 flex flex-wrap gap-2.5">
          {f.options!.map((o) => (
            <label
              key={o.value}
              className={`relative flex min-h-12 items-center rounded-xl border ${border} bg-white/5 px-5 py-2.5 font-medium transition-colors hover:border-white/60 has-checked:border-brand has-checked:bg-brand/12 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-white`}
            >
              <input type={type} value={o.value} className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-xl focus-visible:outline-none" aria-invalid={error ? true : undefined} {...register(f.name)} />
              <svg aria-hidden viewBox="0 0 24 24" className="mr-2 hidden size-4 text-brand peer-checked:block" fill="none" stroke="currentColor" strokeWidth="4.5"><path className="tick" pathLength="1" d="m3 13 6 6L21 5" /></svg>
              {o.label}
            </label>
          ))}
        </div>
        {errorNote}
      </fieldset>
    );
  }

  return (
    <div className={f.half ? "" : "sm:col-span-2"}>
      <label htmlFor={f.name} className="font-medium">{labelText}</label>
      {notes}
      <div className="mt-2">
        {f.type === "textarea" ? (
          <textarea id={f.name} rows={4} maxLength={f.maxLength} className={`${input} ${border} resize-y`} {...register(f.name)} {...aria} />
        ) : f.type === "select" ? (
          <select id={f.name} className={`${input} ${border}`} {...register(f.name)} {...aria}>
            <option value="">Choose…</option>
            {f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ) : (
          <input
            id={f.name}
            // `number` and `url` stay text inputs: spinners and strict browser URL rules get in the way.
            type={f.type === "tel" || f.type === "email" ? f.type : "text"}
            inputMode={f.inputMode}
            autoComplete={f.autoComplete ?? "off"}
            autoCapitalize={f.name === "gstin" ? "characters" : f.type === "url" || f.name === "domainName" ? "none" : undefined}
            maxLength={f.maxLength}
            className={`${input} ${border}`}
            {...register(f.name)}
            {...aria}
          />
        )}
      </div>
      {errorNote}
    </div>
  );
}
