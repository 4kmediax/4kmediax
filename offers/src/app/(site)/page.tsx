import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon, type IconName } from "@/components/site/Icon";
import { Illustration } from "@/components/site/Illustration";
import { Words } from "@/components/site/Words";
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
        <Terms />
        <Faqs />
        <FinalCta />
        <div className="pointer-events-none sticky bottom-0 z-30 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          <Link href="/apply" data-track="mobile_sticky" className="btn btn-brand pointer-events-auto w-full shadow-[0_6px_24px_rgb(0_0_0/0.5)]">Apply Now</Link>
        </div>
      </div>
    </>
  );
}

function Hero() {
  return (
    <section className="hero overflow-clip">
      <div className="wrap grid items-center gap-14 py-12 text-center sm:py-16 lg:grid-cols-[51fr_49fr] lg:gap-0 lg:py-24 lg:text-left">
        <div className="relative z-10">
          <p className="hero-in flex items-center justify-center gap-3 font-display text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-brand sm:text-xs lg:justify-start" style={order(0)}>
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-brand shadow-[0_0_0_5px_rgb(225_213_55/0.12)]" />{campaign.eyebrow}
          </p>
          <h1 className="mt-6 text-[min(11.6vw,5rem)] font-bold leading-[0.98] tracking-[-0.06em] lg:text-[min(6.3vw,5.6rem)]">
            <span className="block"><Words text="Your Business." /></span>{" "}
            <span className="block"><Words text="Your Website." start={2} /></span>{" "}
            <span className="mt-1.5 block text-[0.79em] leading-[1.09]"><Words accent="Zero Development Cost." start={4} /></span>
          </h1>
          <p className="hero-in mx-auto mt-7 max-w-lg text-lg leading-relaxed text-soft lg:mx-0" style={order(3)}>
            We&rsquo;re selecting <strong className="font-semibold text-white">five eligible businesses</strong> to receive a
            professionally developed website with one year of complimentary hosting.
          </p>
          <div className="hero-in mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start" style={order(4)}>
            <Link href="/apply" data-track="hero" className="btn btn-brand">Check Eligibility &amp; Apply</Link>
            <a href="#program" className="btn btn-ghost">Explore the Program</a>
          </div>
        </div>
        <div aria-hidden className="hero-in relative isolate mx-auto w-full max-w-xl lg:max-w-none" style={order(5)}>
          <div className="gridlines absolute -inset-x-[20%] -inset-y-1/4 -z-10" />
          <svg viewBox="0 0 600 460" fill="none" className="absolute -left-[2%] -top-[12%] w-[105%] text-brand">
            <path className="orbit" stroke="currentColor" strokeOpacity=".45" strokeDasharray="4 7" d="M18 170Q48 -27 383 55T570 358Q439 463 102 377" />
            <g fill="currentColor">
              {["M430 8Q432 33 452 34Q432 37 430 59Q426 37 407 34Q426 32 430 8", "M72 64Q74 78 88 80Q74 81 72 96Q70 81 56 80Q70 78 72 64", "M521 377Q523 398 542 400Q523 403 521 422Q518 403 500 400Q518 398 521 377"].map((d, i) => <path key={d} className="spark" style={order(i)} d={d} />)}
            </g>
          </svg>
          <Illustration name="studio" eager className="relative lg:-ml-[5%] lg:w-[113%] lg:max-w-none" />
        </div>
      </div>
    </section>
  );
}

function Highlights() {
  const items: [IconName, string, string][] = [
    ["business", String(campaign.places), "Selected Businesses"],
    ["rupee", "₹0", "Development Cost"],
    ["server", `${campaign.hostingYears} Year`, "Free Hosting"],
  ];
  return (
    <section aria-label="Campaign highlights" className="wrap">
      <dl className="grid grid-cols-3 divide-x divide-line border-y border-line py-6 sm:py-9">
        {items.map(([icon, value, label], i) => (
          <div key={label} data-reveal="up" style={order(i)} className="grid justify-items-center gap-x-5 px-1.5 text-center sm:grid-cols-[auto_auto] sm:justify-center sm:text-left">
            <Icon name={icon} className="size-7 text-brand sm:row-span-2 sm:size-9 sm:self-center" />
            <dt className="order-3 text-xs text-soft sm:order-none sm:col-start-2 sm:row-start-2 sm:justify-self-start sm:text-[0.95rem]">{label}</dt>
            <dd className="mt-1.5 font-display text-2xl font-bold tracking-[-0.05em] sm:col-start-2 sm:row-start-1 sm:mt-0 sm:justify-self-start sm:text-[2.6rem] sm:leading-tight">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function WhatYouGet() {
  const items: [IconName, string, string][] = [
    ["layout", "Professional static website", "Give customers a clear view of what you offer and how to reach you."],
    ["refresh", "New build or redesign", "Start from scratch or refresh your existing website."],
    ["phone", "Responsive design", "Layouts that adapt to phones, tablets and desktops."],
    ["server", "One year of hosting", "Your first year of website hosting is covered."],
    ["edit", "Minor content updates", `Keep details like opening hours and contact information current.${terms.minorUpdatesLimit ? ` ${terms.minorUpdatesLimit}.` : ""}`],
    ["wrench", "Technical bug fixes", "Get help resolving technical issues with your site."],
  ];
  const approved = [
    ...extras.filter((e) => e.approved).map((e) => e.label),
    ...(terms.maximumPages ? [`Up to ${terms.maximumPages} pages`] : []),
  ];
  const wide = (i: number) => i === 0 || i === items.length - 1;
  return (
    <section id="program" className="wrap py-20 sm:py-28">
      <p className="kicker">About the program</p>
      <h2 data-reveal="words" className="section-title mt-4"><Words text="What you" accent="get." /></h2>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-10">
        {items.map(([icon, title, text], i) => (
          <li
            key={title} data-reveal="up" className={`tile card rounded-3xl p-7 sm:p-8 ${wide(i) ? "lg:col-span-4" : "lg:col-span-3"}`}
            style={{ ...order(i % 3), ...(wide(i) && { "--tint": "radial-gradient(ellipse at top right, rgb(225 213 55 / 0.09), transparent 70%)" }) } as CSSProperties}
          >
            <Icon name={icon} className="size-8 text-brand" />
            <h3 className="mt-9 text-[1.4rem] font-bold leading-tight tracking-[-0.035em]">{title}</h3>
            <p className="mt-3 leading-relaxed text-soft">{text}</p>
          </li>
        ))}
      </ul>
      {approved.length > 0 && <p className="mt-6 text-lg">Also included: {approved.join(", ")}.</p>}
    </section>
  );
}

function Eligibility() {
  const accepted = structures.map((s) => (["LLPs", "OPCs"].includes(s) ? s : s.toLowerCase()));
  return (
    <section id="eligibility" className="bg-surface py-20 sm:py-28">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[45fr_48fr] lg:gap-[7%]">
        <div data-reveal="art" className="order-last mx-auto w-full max-w-md lg:order-none lg:max-w-none"><Illustration name="team" /></div>
        <div>
          <p className="kicker">Eligibility</p>
          <h2 data-reveal="words" className="section-title mt-4"><Words text="Is this" accent="for you?" /></h2>
          <p className="mt-7 text-lg leading-relaxed text-soft">
            We welcome registered {accepted.slice(0, -1).join(", ")} and {accepted.at(-1)}. Unregistered businesses and individuals
            without an operational business are not eligible.
            {terms.minimumOperatingMonths && ` Your business should have been operating for at least ${terms.minimumOperatingMonths} months.`}
          </p>
          <ul className="mt-5">
            {eligibility.map((e, i) => (
              <li key={e.title} data-reveal="up" style={order(i)} className="flex gap-4 py-3 text-lg"><Icon name="check" className="mt-0.5 size-6 shrink-0 text-brand" />{e.title}</li>
            ))}
          </ul>
          <Link href="/apply" data-track="eligibility" className="btn btn-brand mt-7">Check Eligibility &amp; Apply</Link>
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
  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-[45fr_48fr] lg:gap-[7%]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="kicker">How it works</p>
          <h2 data-reveal="words" className="section-title mt-4"><span className="block"><Words text="From application" /></span>{" "}<Words accent="to launch." start={2} /></h2>
          {timing.length > 0 && (
            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
              {timing.map(([k, v]) => <div key={k}><dt className="text-soft">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
            </dl>
          )}
          <div data-reveal="art" className="mx-auto mt-10 max-w-lg lg:max-w-none"><Illustration name="work" /></div>
        </div>
        <div className="steps relative lg:pt-4">
          <span aria-hidden className="absolute bottom-16 left-[1.3rem] top-6 border-l border-dashed border-brand/40" />
          <span aria-hidden className="rail-fill absolute bottom-16 left-[1.27rem] top-6 w-0.5 bg-brand" />
          <ol className="space-y-9">
            {steps.map((s, i) => (
              <li key={s.title} className="relative flex gap-6">
                <span aria-hidden className="step-dot grid size-[2.7rem] shrink-0 place-items-center rounded-full border border-brand/50 bg-brand font-display font-bold tabular-nums text-ink">{i + 1}</span>
                <div>
                  <h3 className="text-[1.45rem] font-bold leading-tight tracking-[-0.035em]">{s.title}</h3>
                  <p className="mt-1.5 text-lg text-soft">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Terms() {
  const list = excluded.map((e, i) => (i ? e.charAt(0).toLowerCase() + e.slice(1) : e));
  const items = [
    ["What’s included", "Five selected businesses receive a new static site or a redesign, one year of hosting, minor updates and technical bug fixes. Selection is not guaranteed."],
    ["What you cover", `You buy and renew your domain. ${terms.hostingRenewalPolicy ?? "Hosting renewal terms after year one are still to be confirmed."}`],
    ["What’s outside the offer", `${list.slice(0, -1).join(", ")} and ${list.at(-1)} require separate approval. You don’t have to buy any additional services.`],
  ];
  return (
    <section id="terms" className="bg-surface py-20 sm:py-28">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[45fr_48fr] lg:gap-[7%]">
        <div data-reveal="art" className="order-last mx-auto w-full max-w-md lg:order-none lg:max-w-none"><Illustration name="terms" /></div>
        <div>
          <p className="kicker">Program terms</p>
          <h2 data-reveal="words" className="section-title mt-4"><Words text="Terms of" accent="Service." /></h2>
          <dl className="mt-8 space-y-6">
            {items.map(([k, v], i) => (
              <div key={k} data-reveal="up" style={order(i)}>
                <dt className="font-display text-[1.35rem] font-bold tracking-[-0.035em]">{k}</dt>
                <dd className="mt-2 text-lg leading-relaxed text-soft">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/terms" className="btn btn-ghost">Read the full terms</Link>
            <Link href="/privacy" className="btn btn-ghost">Privacy Policy</Link>
          </div>
        </div>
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
    <section id="faqs" className="py-20 sm:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[45fr_48fr] lg:gap-[7%]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="kicker">FAQs</p>
          <h2 data-reveal="words" className="section-title mt-4"><Words text="Got" accent="questions?" /></h2>
          <div data-reveal="art" className="mx-auto mt-8 max-w-lg lg:max-w-none"><Illustration name="faq" /></div>
          <p className="mt-6 text-center text-soft">Still curious? <a className="link" href={`mailto:${company.email}`}>Ask our team</a></p>
        </div>
        <div>
          {faqs.map((f) => (
            <details key={f.q} name="faq" className="faq border-b border-line">
              <summary className="flex min-h-16 list-none items-center justify-between gap-5 py-5 transition-colors hover:text-brand">
                <h3 className="text-pretty font-sans text-[1.06rem] font-semibold leading-snug">{f.q}</h3>
                <svg aria-hidden viewBox="0 0 24 24" className="faq-mark size-5 shrink-0 transition-transform duration-300" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 4v16M4 12h16" /></svg>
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
    <section className="border-t border-line bg-[radial-gradient(at_50%_100%,rgb(225_213_55/0.09),transparent_65%)] py-20 text-center sm:py-28">
      <div className="wrap">
        <h2 data-reveal="words" className="section-title"><Words text="Ready to" accent="go live?" /></h2>
        <Link href="/apply" data-track="final" className="btn btn-brand mt-8">Check Eligibility &amp; Apply</Link>
      </div>
    </section>
  );
}
