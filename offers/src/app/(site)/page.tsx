import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BuildVisual } from "@/components/site/BuildVisual";
import { Mark } from "@/components/site/Mark";
import { Steps } from "@/components/site/Steps";
import { Words } from "@/components/site/Words";
import { campaign, company, extras, projects, siteUrl, terms } from "@/config/campaign";
import { eligibility, excluded, faqs, seo, structures } from "@/config/content";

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

const order = (i: number) => ({ "--i": i }) as CSSProperties;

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
    <section className="hero relative overflow-clip bg-ink-deep">
      <div aria-hidden className="glow drift absolute -left-60 -top-72 size-[52rem]" />
      <div className="wrap relative pt-10 text-center sm:pt-12">
        <p className="hero-in inline-block rounded-full border border-line bg-white/5 px-5 py-2 text-sm font-medium" style={order(0)}>{campaign.eyebrow}</p>
        <h1 className="mt-6 text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.08] tracking-[-0.04em]">
          <span className="block"><Words text="Your Business." /></span>{" "}
          <span className="block"><Words text="Your Website." start={2} /></span>{" "}
          <span className="block text-brand"><Words text="Zero Development Cost." start={4} /></span>
        </h1>
        <p className="hero-in mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-soft" style={order(4)}>
          We&rsquo;re selecting five eligible businesses to receive a professionally developed website with one year of
          complimentary hosting.
        </p>
        <div className="hero-in mt-8 flex flex-col justify-center gap-3 sm:flex-row" style={order(5)}>
          <Link href="/apply" data-track="hero" className="btn btn-brand">Check Eligibility &amp; Apply</Link>
          <a href="#program" className="btn btn-ghost">Explore the Program</a>
        </div>
        <div className="hero-in stage mx-auto mt-10 max-w-4xl pb-16 text-left sm:pb-24" style={order(6)}>
          <div className="stand"><BuildVisual /></div>
        </div>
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
    <section aria-label="Campaign highlights" className="border-y border-line bg-ink">
      <dl className="wrap grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {items.map(([value, label], i) => (
          <div key={label} data-reveal="up" style={order(i)} className="flex items-baseline justify-between gap-4 py-6 sm:flex-col sm:items-center sm:gap-1 sm:py-12">
            <dt className="order-2 text-soft">{label}</dt>
            <dd className="text-4xl font-bold tracking-tight sm:text-5xl">{value}</dd>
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
  const tile = "tile card flex min-h-64 flex-col justify-between gap-8 overflow-hidden rounded-3xl p-7";
  const title = "text-xl font-semibold tracking-tight";
  return (
    <section id="program" className="bg-ink py-20 sm:py-28">
      <div className="wrap">
        <div className="mx-auto max-w-3xl text-center">
          <h2 data-reveal="words" className="section-title"><Words text="A real business website," accent="built by our team." /></h2>
          <p data-reveal="up" className="mt-5 text-lg text-soft">
            This is a selective growth initiative, not a random giveaway. Five businesses get the same professional
            static website work we do for clients.
          </p>
        </div>

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <li data-reveal="up" className="tile card relative flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-3xl p-7 sm:col-span-2 sm:p-9 lg:col-span-3 lg:row-span-2">
            <Mark outline className="absolute right-6 top-7 h-[52%] text-brand" />
            <h3 className="relative max-w-sm text-3xl font-bold leading-tight tracking-tight">Professional static website development</h3>
            <p className="relative mt-3 max-w-md text-lg text-soft">Designed and developed by 4KMEDIA around your business, at zero development cost.</p>
          </li>
          <li data-reveal="up" style={order(1)} className={`${tile} sm:col-span-2 lg:col-span-3`}>
            <div aria-hidden className="relative h-20">
              <span className="absolute inset-0 grid grid-cols-[1fr_2fr] gap-2 rounded-xl border border-dashed border-white/35 p-2.5">
                <i className="rounded-md border border-dashed border-white/30" /><i className="rounded-md border border-dashed border-white/30" />
              </span>
              <span className="fresh absolute inset-0 grid grid-cols-[1fr_2fr] gap-2 rounded-xl bg-white p-2.5">
                <i className="rounded-md bg-ink" /><i className="rounded-md bg-brand" />
              </span>
            </div>
            <div>
              <h3 className={title}>New website or existing website redesign</h3>
              <p className="mt-2 text-soft">Start from nothing, or replace the site you have outgrown.</p>
            </div>
          </li>
          <li data-reveal="up" style={order(2)} className={`${tile} sm:col-span-2 lg:col-span-3`}>
            <span aria-hidden className="device flex flex-col gap-2 rounded-xl border-2 border-white/60 p-2">
              <i className="flex-1 rounded bg-brand" /><i className="h-1.5 rounded bg-white/60" /><i className="h-1.5 w-2/3 rounded bg-white/30" />
            </span>
            <div>
              <h3 className={title}>Mobile-responsive design</h3>
              <p className="mt-2 text-soft">Comfortable to use on phones, tablets and desktops.</p>
            </div>
          </li>
          <li data-reveal="up" className={`${tile} lg:col-span-2`}>
            <svg aria-hidden viewBox="0 0 72 72" className="size-18 -rotate-90 text-brand" fill="none" strokeWidth="5">
              <circle cx="36" cy="36" r="32" stroke="#fff" strokeOpacity=".15" />
              <circle className="draw draw-slow" pathLength="1" cx="36" cy="36" r="32" stroke="currentColor" />
              <text x="36" y="37" transform="rotate(90 36 36)" fill="#fff" fontSize="17" fontWeight="700" textAnchor="middle" dominantBaseline="middle">1 yr</text>
            </svg>
            <div>
              <h3 className={title}>Complimentary hosting</h3>
              <p className="mt-2 text-soft">One year of hosting included. You own the domain.</p>
            </div>
          </li>
          <li data-reveal="up" style={order(1)} className={`${tile} lg:col-span-2`}>
            <div aria-hidden className="space-y-3 pt-2">
              <span className="block h-2.5 w-4/5 rounded-full bg-white/20" />
              <span className="relative block h-2.5 w-3/5 rounded-full bg-white/20"><i className="fresh absolute inset-0 rounded-full bg-brand" /></span>
              <span className="block h-2.5 w-2/3 rounded-full bg-white/20" />
            </div>
            <div>
              <h3 className={title}>Minor content updates</h3>
              <p className="mt-2 text-soft">Small text and image changes{terms.minorUpdatesLimit ? `: ${terms.minorUpdatesLimit}` : ""}.</p>
            </div>
          </li>
          <li data-reveal="up" style={order(2)} className={`${tile} sm:col-span-2 lg:col-span-2`}>
            <svg aria-hidden viewBox="0 0 48 48" className="size-14 text-brand" fill="none" stroke="currentColor" strokeWidth="4"><path className="draw" pathLength="1" d="m6 26 12 12L42 10" /></svg>
            <div>
              <h3 className={title}>Technical bug fixes</h3>
              <p className="mt-2 text-soft">If something on the site breaks, we repair it.</p>
            </div>
          </li>
        </ul>

        {approved.length > 0 && <p className="mt-6 text-center text-lg">Also included: {approved.join(", ")}.</p>}
        <p className="mx-auto mt-10 max-w-3xl text-center text-soft">
          <strong className="font-semibold text-white">Not part of the offer:</strong>{" "}
          {excluded.map((e, i) => (i ? e.charAt(0).toLowerCase() + e.slice(1) : e)).join(", ")}, unless separately approved.
        </p>
      </div>
    </section>
  );
}

function Eligibility() {
  const accepted = structures.map((s) => (["LLPs", "OPCs"].includes(s) ? s : s.toLowerCase()));
  return (
    <section id="eligibility" className="bg-ink-floor py-20 sm:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 data-reveal="words" className="section-title"><Words text="Is your business" accent="eligible?" /></h2>
          <p data-reveal="up" className="mt-5 text-lg text-soft">
            We accept {accepted.slice(0, -1).join(", ")} and {accepted.at(-1)}.
            {terms.minimumOperatingMonths && ` Your business should have been operating for at least ${terms.minimumOperatingMonths} months.`}
          </p>
          <p data-reveal="up" className="mt-5 text-lg">Individuals without an operational business are not eligible for this program.</p>
          <Link href="/apply" data-track="eligibility" className="btn btn-brand mt-8">Check your eligibility</Link>
        </div>
        <ul className="space-y-3">
          {eligibility.map((e) => (
            <li key={e.title} data-reveal="up" className="card flex gap-5 rounded-2xl p-6">
              <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 size-6 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.5"><path className="draw" pathLength="1" d="m4 13 5 5L20 6" /></svg>
              <div>
                <h3 className="text-lg font-semibold tracking-tight">{e.title}</h3>
                <p className="mt-1 text-soft">{e.text}</p>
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
    <section id="how-it-works" className="bg-ink py-20 sm:py-28">
      <div className="wrap">
        <h2 data-reveal="words" className="section-title mx-auto max-w-2xl text-center"><Words text="From application to launch" accent="in seven steps." /></h2>
        {timing.length > 0 && (
          <dl className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-3 text-center">
            {timing.map(([k, v]) => <div key={k}><dt className="text-soft">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
        )}
        <Steps />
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
    <section id="faqs" className="bg-ink-floor py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-5">
        <h2 data-reveal="words" className="section-title text-center"><Words text="Questions," accent="answered plainly." /></h2>
        <div className="mt-12 border-t border-line">
          {faqs.map((f) => (
            <details key={f.q} name="faq" data-reveal="up" className="faq border-b border-line">
              <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 transition-colors hover:text-brand">
                <h3 className="text-lg font-semibold">{f.q}</h3>
                <span aria-hidden className="faq-mark grid size-9 shrink-0 place-items-center rounded-full border border-line text-xl leading-none text-brand transition-transform duration-300">+</span>
              </summary>
              <p className="max-w-2xl pb-7 leading-relaxed text-soft">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-center text-soft">
          Something else on your mind? Write to <a className="link" href={`mailto:${company.email}`}>{company.email}</a>.
        </p>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="bg-ink py-20 sm:py-28">
      <div className="wrap">
        <div data-reveal="up" className="card relative overflow-hidden rounded-3xl px-6 py-16 text-center sm:py-24">
          <div aria-hidden className="glow absolute -bottom-80 left-1/2 size-[44rem] -translate-x-1/2" />
          <h2 data-reveal="words" className="section-title relative mx-auto max-w-2xl"><Words text="Could your business be" accent="one of the five?" /></h2>
          <p className="relative mx-auto mt-5 max-w-xl text-lg text-soft">Five questions tell you if you are eligible. If you are, carry straight on with the application.</p>
          <Link href="/apply" data-track="final" className="btn btn-brand relative mt-9">Check Eligibility &amp; Apply</Link>
        </div>
      </div>
    </section>
  );
}
