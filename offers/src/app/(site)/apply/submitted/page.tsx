import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { company } from "@/config/campaign";
import { REFERENCE_COOKIE, isReference } from "@/lib/reference";
import { emailConfigured } from "@/lib/server/email";

export const metadata: Metadata = { title: "Application submitted", robots: { index: false, follow: false } };

export default async function SubmittedPage() {
  // Set by the server only after the application has been stored.
  const reference = (await cookies()).get(REFERENCE_COOKIE)?.value;
  if (!isReference(reference)) redirect("/apply");

  return (
    <div className="relative overflow-clip bg-ink-deep">
    <div aria-hidden className="glow absolute -top-96 left-1/2 size-[52rem] -translate-x-1/2" />
    <div className="relative mx-auto w-full max-w-3xl px-5 py-14 text-center sm:py-20">
      <svg aria-hidden viewBox="0 0 72 72" className="mx-auto mb-7 size-20 text-brand" fill="none" stroke="currentColor" strokeWidth="4">
        <circle className="tick" pathLength="1" cx="36" cy="36" r="33" /><path className="tick" style={{ animationDelay: "700ms" }} pathLength="1" d="m21 37 11 11 20-23" />
      </svg>
      <h1 className="section-title">Application Submitted Successfully!</h1>
      <div className="step-in mt-9 rounded-3xl border border-brand/50 bg-surface p-7 sm:p-9">
        <p className="text-soft">Your application reference number</p>
        <p className="mt-2 select-all whitespace-nowrap text-[clamp(1.5rem,7vw,2.9rem)] font-bold text-brand leading-none tracking-tight tabular-nums">{reference}</p>
      </div>
      <p className="mt-5 text-soft">
        Keep this number for any conversation with us.
        {emailConfigured && " We are also sending it to your email address."}
      </p>
      <h2 className="mt-12 text-2xl font-semibold tracking-tight">What happens next</h2>
      <p className="mt-3 mx-auto max-w-xl text-lg text-soft">
        Our team reviews every submission. If your business is shortlisted, we will contact you for verification and a
        short consultation. Applying does not guarantee selection.
      </p>
      <p className="mt-4 mx-auto max-w-xl text-lg text-soft">
        We will never ask you to pay to be selected. If anyone does, tell us at{" "}
        <a className="link" href={`mailto:${company.email}`}>{company.email}</a>.
      </p>
      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <a href={company.website} className="btn btn-brand">Visit 4kmedia.in</a>
        <Link href="/" className="btn btn-ghost">Back to the program</Link>
      </div>
    </div>
    </div>
  );
}
