import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BuildVisual } from "@/components/site/BuildVisual";
import { campaign, company, extras, projects, siteUrl, terms } from "@/config/campaign";
import { eligibility, excluded, faqs, seo, steps, structures } from "@/config/content";

export const metadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", locale: "en_IN", siteName: "4KMEDIA", url: "/",
    title: seo.title, description: seo.description,
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization", "@id": `${company.website}/#organization`, name: company.name, url: company.website,
      logo: `${company.website}/assets/33.png`, email: company.email, telephone: "+919989958238",
      sameAs: company.social.slice(0, 3).map((s) => s.href),
    },
    {
      "@type": "WebPage", "@id": `${siteUrl}/#webpage`, url: siteUrl, name: seo.title, description: seo.description,
      inLanguage: "en-IN", publisher: { "@id": `${company.website}/#organization` },
    },
    {
      "@type": "FAQPage", "@id": `${siteUrl}/#faqs`,
      mainEntity: faqs.filter((f) => !f.pending).map((f) => ({
        "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <Hero />
      {/* The mobile Apply bar sticks for the length of this wrapper, so it never competes with the hero button. */}
      <div>
        <Highlights />
        <WhatYouGet />
        <Eligibility />
        <HowItWorks />
        {projects.length > 0 && <Portfolio />}
        <Faqs />
        <FinalCta />
        <div className="sticky bottom-0 z-30 border-t border-line bg-ink-deep p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          <Link href="/apply" data-track="mobile_sticky" className="btn btn-brand w-full">Apply Now</Link>
        </div>
      </div>
    </>
  );
}

function Hero() {
  return (
    <section className="overflow-x-clip bg-ink-deep">
      <div className="wrap grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:py-20">
        <div>
          <p className="font-medium text-brand">{campaign.eyebrow}</p>
          <h1 className="mt-5 text-[clamp(2.5rem,4.7vw,4.25rem)] font-bold leading-[0.98] tracking-[-0.045em]">
            <span className="block">Your Business.</span>{" "}
            <span className="block">Your Website.</span>{" "}
            <span className="block text-brand">Zero Development Cost.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-soft sm:text-xl">
            We&rsquo;re selecting five eligible businesses to receive a professionally developed website with one year of
            complimentary hosting.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/apply" data-track="hero" className="btn btn-brand">Check Eligibility &amp; Apply</Link>
            <a href="#program" className="btn btn-ghost">Explore the Program</a>
          </div>
        </div>
        <BuildVisual />
      </div>
    </section>
  );
}

function Highlights() {
  const items = [
    [String(campaign.places), "Selected Businesses"],
    ["₹0", "Development Cost"],
    [`${campaign.hostingYears} Year`, "Free Hosting"],
  ];
  return (
    <section aria-label="Campaign highlights" className="border-y border-line">
      <dl className="wrap grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {items.map(([value, label]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-6 sm:flex-col sm:items-start sm:justify-start sm:gap-2 sm:px-8 sm:py-10 sm:first:pl-0">
            <dt className="order-2 text-soft">{label}</dt>
            <dd className="text-4xl font-bold tracking-tight sm:text-6xl">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function WhatYouGet() {
  const approved = [
    ...extras.filter((e) => e.approved).map((e) => e.label),
    ...(terms.maximumPages ? [`Up to ${terms.maximumPages} pages`] : []),
  ];
  const tile = "flex flex-col justify-between gap-10 rounded-2xl border border-line bg-surface p-7";
  return (
    <section id="program" className="py-20 sm:py-28">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2 className="section-title">A real business website, built by our team.</h2>
          <p className="max-w-xl text-lg text-soft lg:justify-self-end">
            This is a selective growth initiative, not a random giveaway. Five businesses get the same professional
            static website work we do for clients.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <li className="on-brand relative flex min-h-80 flex-col justify-end overflow-hidden rounded-2xl bg-brand p-7 text-ink sm:col-span-2 lg:col-span-3 lg:row-span-2 lg:p-10">
            <svg aria-hidden viewBox="0 0 790 1100" className="absolute -right-10 -top-16 h-[95%] opacity-[0.13]" fill="currentColor">
              <path fillRule="evenodd" d="M196 9 370 385 788 109 453 574 689 1098 282 1060 264 639 0 886ZM198 352 259 493 117 651Z" />
              <circle cx="358" cy="83" r="82" />
            </svg>
            <h3 className="relative max-w-sm text-3xl font-bold leading-tight tracking-tight lg:text-4xl">Professional static website development</h3>
            <p className="relative mt-4 max-w-md text-lg">Designed and developed by 4KMEDIA around your business, at zero development cost.</p>
          </li>
          <li className={`${tile} sm:col-span-2 lg:col-span-3`}>
            <div aria-hidden className="flex items-center gap-4">
              <span className="h-14 flex-1 rounded-lg border border-dashed border-white/35" />
              <span className="text-brand">→</span>
              <span className="flex h-14 flex-1 items-end gap-1.5 rounded-lg bg-white p-2.5">
                <i className="h-full w-1/2 rounded-sm bg-brand" /><i className="h-2 flex-1 rounded-sm bg-ink/25" />
              </span>
            </div>
            <div>
              <h3 className="text-xl font-semibold">New website or existing website redesign</h3>
              <p className="mt-2 text-soft">Start from nothing, or replace the site you have outgrown.</p>
            </div>
          </li>
          <li className={`${tile} sm:col-span-2 lg:col-span-3`}>
            <div aria-hidden className="flex h-16 items-end gap-3">
              <span className="h-16 w-28 rounded-md border-2 border-white/60" />
              <span className="h-13 w-10 rounded-md border-2 border-white/60" />
              <span className="h-10 w-5.5 rounded border-2 border-brand" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">Mobile-responsive design</h3>
              <p className="mt-2 text-soft">Comfortable to use on phones, tablets and desktops.</p>
            </div>
          </li>
          <li className={`${tile} lg:col-span-2`}>
            <p aria-hidden className="text-5xl font-bold tracking-tight text-brand">1 year</p>
            <div>
              <h3 className="text-xl font-semibold">Complimentary hosting</h3>
              <p className="mt-2 text-soft">One year of hosting included. You own the domain.</p>
            </div>
          </li>
          <li className={`${tile} lg:col-span-2`}>
            <div aria-hidden className="space-y-2">
              <span className="block h-2.5 w-4/5 rounded bg-white/20" />
              <span className="block h-2.5 w-3/5 rounded bg-brand" />
              <span className="block h-2.5 w-2/3 rounded bg-white/20" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">Minor content updates</h3>
              <p className="mt-2 text-soft">Small text and image changes{terms.minorUpdatesLimit ? `: ${terms.minorUpdatesLimit}` : ""}.</p>
            </div>
          </li>
          <li className={`${tile} sm:col-span-2 lg:col-span-2`}>
            <svg aria-hidden viewBox="0 0 48 48" className="size-11 text-brand" fill="none" stroke="currentColor" strokeWidth="4">
              <path d="m6 26 12 12L42 10" />
            </svg>
            <div>
              <h3 className="text-xl font-semibold">Technical bug fixes</h3>
              <p className="mt-2 text-soft">If something on the site breaks, we repair it.</p>
            </div>
          </li>
        </ul>

        {approved.length > 0 && <p className="mt-6 text-lg">Also included: {approved.join(", ")}.</p>}
        <p className="mt-8 max-w-3xl text-soft">
          <strong className="font-semibold text-white">Not part of the offer:</strong>{" "}
          {excluded.map((e, i) => (i ? e.charAt(0).toLowerCase() + e.slice(1) : e)).join(", ")}, unless separately approved.
        </p>
      </div>
    </section>
  );
}

function Eligibility() {
  return (
    <section id="eligibility" className="border-t border-line bg-ink-deep py-20 sm:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="section-title">Is your business eligible?</h2>
          <p className="mt-6 text-lg text-soft">
            We accept {structures.map((s, i) => (i === 0 || s === "Companies" || s === "Partnerships" ? s.toLowerCase() : s)).join(", ").replace(/, ([^,]*)$/, " and $1")}.
          </p>
          {terms.minimumOperatingMonths && (
            <p className="mt-4 text-lg text-soft">Your business should have been operating for at least {terms.minimumOperatingMonths} months.</p>
          )}
          <p className="mt-6 rounded-xl border border-brand/50 p-5">
            Individuals without an operational business are not eligible for this program.
          </p>
          <Link href="/apply" data-track="eligibility" className="btn btn-brand mt-8">Check your eligibility</Link>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {eligibility.map((e) => (
            <li key={e.title} className="flex gap-5 py-6">
              <svg aria-hidden viewBox="0 0 24 24" className="mt-1 size-6 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m4 13 5 5L20 6" /></svg>
              <div>
                <h3 className="text-xl font-semibold tracking-tight">{e.title}</h3>
                <p className="mt-1.5 text-soft">{e.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function HowItWorks() {
  const timing = [
    ["Applications close", terms.applicationDeadline],
    ["Selection", terms.selectionDate],
    ["Development time", terms.developmentTimeline],
  ].filter((t): t is [string, string] => Boolean(t[1]));
  return (
    <section id="how-it-works" className="border-t border-line py-20 sm:py-28">
      <div className="wrap">
        <h2 className="section-title max-w-2xl">From application to launch in seven steps.</h2>
        {timing.length > 0 && (
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-3">
            {timing.map(([k, v]) => <div key={k}><dt className="text-soft">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
        )}
        <ol className="track relative mt-14">
          <li aria-hidden className="absolute bottom-6 left-[1.4rem] top-6 w-0.5 bg-white/15 md:left-1/3">
            <span className="track-fill block h-full bg-brand" />
          </li>
          {steps.map((s, i) => (
            <li key={s.title} className="relative grid gap-1.5 pb-12 pl-16 last:pb-0 md:grid-cols-3 md:gap-0 md:pl-0">
              <h3 className="text-xl font-semibold tracking-tight md:pr-14 md:pt-2 md:text-right md:text-2xl">{s.title}</h3>
              <span aria-hidden className="absolute left-0 top-0 grid size-11 place-items-center rounded-full border-2 border-brand bg-ink font-bold tabular-nums text-brand md:left-1/3 md:-translate-x-[1.3rem]">{i + 1}</span>
              <p className="text-lg text-soft md:col-span-2 md:pl-14 md:pt-2.5">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Portfolio() {
  return (
    <section id="portfolio" className="border-t border-line bg-ink-deep py-20 sm:py-28">
      <div className="wrap">
        <h2 className="section-title">Recent work by 4KMEDIA</h2>
        <ul className="mt-12 grid gap-8 md:grid-cols-2">
          {projects.map((p) => (
            <li key={p.image}>
              <Image src={p.image} alt={p.imageAlt} width={1200} height={750} sizes="(min-width: 48rem) 50vw, 100vw" className="aspect-[8/5] w-full rounded-2xl object-cover" />
              <h3 className="mt-5 text-xl font-semibold">{p.client ?? p.industry}</h3>
              {p.client && <p className="text-soft">{p.industry}</p>}
              <p className="mt-2 text-soft">{p.description}</p>
              {p.url && <a href={p.url} rel="noopener" target="_blank" className="link mt-2 inline-block py-2">Visit the website</a>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faqs() {
  return (
    <section id="faqs" className="border-t border-line bg-ink-deep py-20 sm:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
        <div>
          <h2 className="section-title">Questions, answered plainly.</h2>
          <p className="mt-6 text-lg text-soft">
            Something else on your mind? Write to <a className="link" href={`mailto:${company.email}`}>{company.email}</a>.
          </p>
        </div>
        <div className="border-t border-line">
          {faqs.map((f) => (
            <details key={f.q} name="faq" className="faq border-b border-line">
              <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 hover:text-brand">
                <h3 className="text-lg font-semibold">{f.q}</h3>
                <span aria-hidden className="faq-mark text-3xl font-light leading-none text-brand transition-transform">+</span>
              </summary>
              <p className="max-w-2xl pb-7 leading-relaxed text-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="on-brand bg-brand text-ink">
      <div className="wrap flex flex-col gap-8 py-16 sm:py-24 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="max-w-3xl text-[clamp(2.25rem,5.5vw,4.25rem)] font-bold leading-none tracking-[-0.045em]">Could your business be one of the five?</h2>
          <p className="mt-6 max-w-xl text-lg">Five questions tell you if you are eligible. If you are, carry straight on with the application.</p>
        </div>
        <Link href="/apply" data-track="final" className="btn shrink-0 bg-ink text-white hover:bg-black">Check Eligibility &amp; Apply</Link>
      </div>
    </section>
  );
}
