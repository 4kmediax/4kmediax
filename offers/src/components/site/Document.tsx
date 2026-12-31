import { campaign } from "@/config/campaign";

/** Shared layout for the terms, privacy and guidelines pages. */
export function Document({ title, intro, sections }: {
  title: string;
  intro: string;
  sections: { title: string; body: React.ReactNode }[];
}) {
  const id = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className="wrap grid gap-12 py-14 sm:py-20 lg:grid-cols-[16rem_1fr] lg:gap-20">
      <nav aria-label="On this page" className="hidden lg:block">
        <ul className="sticky top-28 text-sm">
          {sections.map((s) => <li key={s.title}><a href={`#${id(s.title)}`} className="block py-3 text-soft hover:text-brand">{s.title}</a></li>)}
        </ul>
      </nav>
      <article className="max-w-2xl">
        <h1 className="section-title">{title}</h1>
        <p className="mt-6 text-lg text-soft">{intro}</p>
        {!campaign.legalApproved && (
          <p role="note" className="mt-8 rounded-xl border border-brand/50 p-5">
            Draft. This document is awaiting final approval by 4KMEDIA LLP and may change before the program opens.
          </p>
        )}
        {sections.map((s) => (
          <section key={s.title} id={id(s.title)} className="mt-12 space-y-4 leading-relaxed text-soft [&_a]:text-brand [&_a]:underline [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-brand">
            <h2 className="text-2xl font-semibold tracking-tight text-white">{s.title}</h2>
            {s.body}
          </section>
        ))}
        <p className="mt-14 text-sm text-soft">Version {campaign.policyVersion}</p>
      </article>
    </div>
  );
}
