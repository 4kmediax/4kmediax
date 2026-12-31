import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BuildVisual } from "@/components/site/BuildVisual";
import { Mark } from "@/components/site/Mark";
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
        <div className="sticky bottom-0 z-30 border-t border-line bg-ink p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          <Link href="/apply" data-track="mobile_sticky" className="btn btn-brand w-full">Apply Now</Link>
        </div>
      </div>
    </>
  );
}

function Hero() {
  return (
    <section className="on-light overflow-x-clip bg-brand text-ink">
      <div className="wrap pt-8 lg:pt-10">
        <p className="text-lg font-semibold">{campaign.eyebrow}</p>
        <h1 className="mt-4 text-[min(10vw,6rem)] font-extrabold leading-[0.92] tracking-[-0.06em] lg:text-[min(7vw,6.25rem)]">
          <span className="block">Your Business.</span>{" "}
          <span className="block">Your Website.</span>{" "}
          <span className="hero-slab -ml-[0.12em] mt-[0.06em] inline-block rounded-[0.16em] bg-ink px-[0.16em] pb-[0.12em] pt-[0.04em] text-brand">
            Zero Development Cost.
          </span>
        </h1>
        <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="lg:pb-20">
            <p className="max-w-xl text-xl font-medium leading-snug sm:text-2xl">
              We&rsquo;re selecting five eligible businesses to receive a professionally developed website with one year of
              complimentary hosting.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-start xl:flex-row">
              <Link href="/apply" data-track="hero" className="btn btn-ink">Check Eligibility &amp; Apply</Link>
              <a href="#program" className="btn border-2 border-ink hover:bg-ink hover:text-white">Explore the Program</a>
            </div>
          </div>
          <div className="relative z-10 -mb-20 sm:-mb-28">
            <div className="hero-frame -rotate-2"><BuildVisual /></div>
            <div aria-hidden className="hero-seal pointer-events-none absolute -right-3 -top-10 size-28 sm:-right-8 sm:-top-14 sm:size-40">
              <svg viewBox="0 0 200 200" className="seal-turn size-full">
                <circle cx="100" cy="100" r="98" fill="#fff" />
                <path id="seal" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0" fill="none" />
                <text fill="#11181f" fontSize="21" fontWeight="800"><textPath href="#seal" textLength="452">Free Website Program 2027 • Five places • </textPath></text>
              </svg>
              <Mark className="absolute inset-0 m-auto h-2/5 text-ink" />
            </div>
          </div>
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
    <section aria-label="Campaign highlights" className="overflow-x-clip bg-ink pt-36 sm:pt-48">
      <dl className="wrap flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
        {items.map(([value, label], i) => (
          <div key={label} data-reveal="up" style={order(i)} className="flex flex-col-reverse">
            <dt className="mb-6 text-xl font-semibold">{label}</dt>
            <dd className={`text-[clamp(6rem,15vw,12.5rem)] font-extrabold leading-[0.95] tracking-[-0.07em] ${i === 1 ? "text-white" : "text-brand"}`}>{value}</dd>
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
  const tile = "tile flex min-h-72 flex-col justify-between gap-10 overflow-hidden rounded-[2rem] p-7 sm:p-9";
  const title = "text-3xl font-extrabold leading-none tracking-[-0.04em] lg:text-4xl";
  return (
    <section id="program" className="overflow-x-clip bg-ink py-20 sm:py-28">
      <div className="wrap">
        <h2 data-reveal="up" className="section-title max-w-5xl">A real business website, built by our team.</h2>
        <p data-reveal="up" className="mt-6 max-w-2xl text-xl text-soft">
          This is a selective growth initiative, not a random giveaway. Five businesses get the same professional static
          website work we do for clients.
        </p>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <li data-reveal="pop" className="tile relative flex min-h-[30rem] flex-col justify-end overflow-hidden rounded-[2rem] bg-brand p-7 text-ink sm:col-span-2 sm:p-10 lg:col-span-3 lg:row-span-2">
            <Mark className="absolute -right-2 -top-6 h-[42%] rotate-6" />
            <h3 className="relative text-5xl font-extrabold leading-[0.92] tracking-[-0.055em] lg:text-6xl">Professional static website development</h3>
            <p className="relative mt-4 max-w-md text-lg font-medium">Designed and developed by 4KMEDIA around your business, at zero development cost.</p>
          </li>
          <li data-reveal="pop" style={order(1)} className={`${tile} bg-white text-ink sm:col-span-2 lg:col-span-3`}>
            <div aria-hidden className="relative h-24">
              <span className="absolute inset-0 grid grid-cols-[1fr_2fr] gap-2 rounded-2xl border-2 border-dashed border-ink/40 p-3">
                <i className="rounded-lg border-2 border-dashed border-ink/30" /><i className="rounded-lg border-2 border-dashed border-ink/30" />
              </span>
              <span className="fresh absolute inset-0 grid grid-cols-[1fr_2fr] gap-2 rounded-2xl bg-ink p-3">
                <i className="rounded-lg bg-white" /><i className="rounded-lg bg-brand" />
              </span>
            </div>
            <div>
              <h3 className={title}>New website or existing website redesign</h3>
              <p className="mt-3 text-lg">Start from nothing, or replace the site you have outgrown.</p>
            </div>
          </li>
          <li data-reveal="pop" style={order(2)} className={`${tile} bg-surface sm:col-span-2 lg:col-span-3`}>
            <span aria-hidden className="device flex flex-col gap-2 rounded-2xl border-4 border-brand p-2.5">
              <i className="flex-1 rounded-md bg-brand" /><i className="h-2 rounded bg-white" /><i className="h-2 w-2/3 rounded bg-white/50" />
            </span>
            <div>
              <h3 className={title}>Mobile-responsive design</h3>
              <p className="mt-3 text-lg text-soft">Comfortable to use on phones, tablets and desktops.</p>
            </div>
          </li>
          <li data-reveal="pop" className={`${tile} bg-surface lg:col-span-2`}>
            <p aria-hidden className="text-8xl font-extrabold leading-none tracking-[-0.07em] text-brand">1 yr</p>
            <div>
              <h3 className={title}>Complimentary hosting</h3>
              <p className="mt-3 text-lg text-soft">One year of hosting included. You own the domain.</p>
            </div>
          </li>
          <li data-reveal="pop" style={order(1)} className={`${tile} bg-brand text-ink lg:col-span-2`}>
            <p aria-hidden className="text-3xl font-bold leading-tight tracking-tight"><s className="opacity-60">Old hours</s><br /><span className="fresh inline-block bg-ink px-2 text-brand">New hours</span></p>
            <div>
              <h3 className={title}>Minor content updates</h3>
              <p className="mt-3 text-lg">Small text and image changes{terms.minorUpdatesLimit ? `: ${terms.minorUpdatesLimit}` : ""}.</p>
            </div>
          </li>
          <li data-reveal="pop" style={order(2)} className={`${tile} bg-white text-ink sm:col-span-2 lg:col-span-2`}>
            <svg aria-hidden viewBox="0 0 48 48" className="size-24" fill="none" stroke="currentColor" strokeWidth="8"><path className="draw" d="m5 25 13 13L43 9" /></svg>
            <div>
              <h3 className={title}>Technical bug fixes</h3>
              <p className="mt-3 text-lg">If something on the site breaks, we repair it.</p>
            </div>
          </li>
        </ul>

        {approved.length > 0 && <p className="mt-6 text-xl">Also included: {approved.join(", ")}.</p>}
        <p className="mt-10 max-w-3xl text-lg text-soft">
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
    <section id="eligibility" className="on-light overflow-x-clip bg-white py-20 text-ink sm:py-28">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
          <h2 data-reveal="up" className="section-title">Is your business eligible?</h2>
          <p data-reveal="up" className="text-xl">
            We accept {accepted.slice(0, -1).join(", ")} and {accepted.at(-1)}.
            {terms.minimumOperatingMonths && ` Your business should have been operating for at least ${terms.minimumOperatingMonths} months.`}
          </p>
        </div>
        <ul className="mt-12 border-t-4 border-ink">
          {eligibility.map((e) => (
            <li key={e.title} data-reveal="left" className="border-b-4 border-ink">
              <div className="group -mx-4 grid gap-x-8 gap-y-1 rounded-2xl px-4 py-6 transition-colors hover:bg-brand sm:grid-cols-[3.5rem_1.6fr_1fr] sm:items-center">
                <svg aria-hidden viewBox="0 0 24 24" className="size-11" fill="none" stroke="currentColor" strokeWidth="4.5"><path className="draw" d="m3 13 6 6L21 5" /></svg>
                <h3 className="text-2xl font-extrabold leading-tight tracking-[-0.035em] sm:text-3xl">{e.title}</h3>
                <p className="text-lg">{e.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col gap-6 rounded-[2rem] bg-ink p-7 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-2xl text-2xl font-bold leading-tight tracking-tight">Individuals without an operational business are not eligible for this program.</p>
          <Link href="/apply" data-track="eligibility" className="btn btn-brand shrink-0">Check your eligibility</Link>
        </div>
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
  const looks = ["bg-brand text-ink", "bg-white text-ink", "bg-surface text-white border-2 border-white/25"];
  return (
    <section id="how-it-works" className="bg-ink py-20 sm:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 data-reveal="up" className="section-title">From application to launch in seven steps.</h2>
          {timing.length > 0 && (
            <dl className="mt-8 space-y-3 text-lg">
              {timing.map(([k, v]) => <div key={k}><dt className="text-soft">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
            </dl>
          )}
        </div>
        {/* A deck: each card sticks a little lower than the last, so finished steps stay visible as edges. */}
        <ol className="space-y-5">
          {steps.map((s, i) => (
            <li key={s.title} className="sticky" style={{ top: `calc(5.5rem + ${i} * 0.8rem)` }}>
              <div className={`flex min-h-80 flex-col justify-between gap-8 rounded-[2rem] p-7 sm:min-h-72 sm:p-9 ${looks[i % 3]}`}>
                <span aria-hidden className="text-8xl font-extrabold leading-[0.8] tracking-[-0.07em] sm:text-9xl">{i + 1}</span>
                <div>
                  <h3 className="text-3xl font-extrabold leading-none tracking-[-0.045em] sm:text-4xl">{s.title}</h3>
                  <p className="mt-3 max-w-lg text-lg">{s.text}</p>
                </div>
              </div>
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
    <section id="faqs" className="on-light bg-white py-20 text-ink sm:py-28">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
          <h2 data-reveal="up" className="section-title">Questions, answered plainly.</h2>
          <p data-reveal="up" className="text-xl">
            Something else on your mind? Write to{" "}
            <a className="font-bold underline underline-offset-4 hover:no-underline" href={`mailto:${company.email}`}>{company.email}</a>.
          </p>
        </div>
        <div className="mt-12 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} name="faq" className="faq rounded-3xl bg-ink/[0.06] open:bg-brand hover:bg-brand">
              <summary className="flex min-h-20 list-none items-center justify-between gap-6 rounded-3xl px-6 py-5 sm:px-8">
                <h3 className="text-xl font-bold leading-tight tracking-[-0.03em] sm:text-2xl">{f.q}</h3>
                <span aria-hidden className="faq-mark grid size-10 shrink-0 place-items-center rounded-full bg-ink text-2xl leading-none text-brand transition-transform duration-300">+</span>
              </summary>
              <p className="max-w-3xl px-6 pb-8 text-lg leading-relaxed sm:px-8">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="on-light relative overflow-hidden bg-brand text-ink">
      <div className="wrap relative grid lg:grid-cols-[1.9fr_1fr]">
        <div className="relative z-10 py-20 sm:py-32">
          <h2 data-reveal="up" className="text-[clamp(3.2rem,9vw,8rem)] font-extrabold leading-[0.88] tracking-[-0.065em]">Could your business be one of the five?</h2>
          <p className="mt-8 max-w-xl text-xl font-medium">Five questions tell you if you are eligible. If you are, carry straight on with the application.</p>
          <Link href="/apply" data-track="final" className="btn btn-ink mt-9">Check Eligibility &amp; Apply</Link>
        </div>
        <div data-reveal="rise" className="hidden self-end lg:block"><Mark className="-mb-16 ml-auto h-[36rem]" /></div>
      </div>
    </section>
  );
}
