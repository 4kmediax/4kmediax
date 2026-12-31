export const control = "min-h-11 w-full rounded-lg border border-white/25 bg-ink-deep px-3 py-2 text-white";

export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm"><span className="mb-1.5 block text-soft">{label}</span>{children}</label>;
}

export function Select({ name, options, defaultValue, placeholder }: {
  name: string; options: readonly { value: string; label: string }[]; defaultValue?: string; placeholder?: string;
}) {
  return (
    <select name={name} defaultValue={defaultValue ?? ""} className={control}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}
