import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { CSSProperties } from "react";
import { company } from "@/config/campaign";
import { REFERENCE_COOKIE, isReference } from "@/lib/reference";
import { emailConfigured } from "@/lib/server/email";

export const metadata: Metadata = { title: "Application submitted", robots: { index: false, follow: false } };

/** One burst of shapes from the logo, thrown outwards. Fixed values keep server and client identical. */
const SHARDS = Array.from({ length: 24 }, (_, i) => ({
  x: Math.round(Math.cos(i * 2.4) * (14 + (i % 5) * 7)),
  y: Math.round(Math.sin(i * 2.4) * (9 + (i % 4) * 5)),
  r: (i * 137) % 540,
}));

export default async function SubmittedPage() {
  // Set by the server only after the application has been stored.
  const reference = (await cookies()).get(REFERENCE_COOKIE)?.value;
  if (!isReference(reference)) redirect("/apply");

  return (
    <div className="on-light relative overflow-hidden bg-brand text-ink">
      <div aria-hidden className="absolute left-1/2 top-1/3">
        {SHARDS.map((d, i) => (
          <svg key={i} viewBox="0 0 10 10" className={`shard absolute size-10 ${i % 3 ? "text-ink" : "text-white"}`}
            style={{ "--i": i % 6, "--x": `${d.x}rem`, "--y": `${d.y}rem`, "--r": `${d.r}deg` } as CSSProperties} fill="currentColor">
            {i % 4 ? <path d="M3 0 10 7 0 10Z" /> : <circle cx="5" cy="5" r="4" />}
          </svg>
        ))}
      </div>
      <div className="wrap relative py-14 sm:py-20">
        <h1 className="section-title max-w-5xl">Application Submitted Successfully!</h1>
        <div className="mt-10 inline-block max-w-full rounded-[2rem] bg-ink p-7 text-white sm:p-10">
          <p className="text-lg font-semibold">Your application reference number</p>
          <p className="mt-2 select-all whitespace-nowrap text-[clamp(1.6rem,8vw,5rem)] font-extrabold leading-none tracking-tight text-brand tabular-nums">{reference}</p>
        </div>
        <p className="mt-5 text-lg font-medium">
          Keep this number for any conversation with us.
          {emailConfigured && " We are also sending it to your email address."}
        </p>
        <h2 className="mt-14 text-4xl font-extrabold tracking-[-0.045em]">What happens next</h2>
        <p className="mt-4 max-w-2xl text-xl">
          Our team reviews every submission. If your business is shortlisted, we will contact you for verification and a
          short consultation. Applying does not guarantee selection.
        </p>
        <p className="mt-4 max-w-2xl text-xl">
          We will never ask you to pay to be selected. If anyone does, tell us at{" "}
          <a className="font-bold underline underline-offset-4" href={`mailto:${company.email}`}>{company.email}</a>.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <a href={company.website} className="btn btn-ink">Visit 4kmedia.in</a>
          <Link href="/" className="btn border-2 border-ink hover:bg-ink hover:text-white">Back to the program</Link>
        </div>
      </div>
    </div>
  );
}
