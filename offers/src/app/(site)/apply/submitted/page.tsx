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
    <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:py-24">
      <h1 className="section-title">Application Submitted Successfully!</h1>
      <div className="mt-10 rounded-2xl bg-brand p-7 text-ink sm:p-10">
        <p className="font-medium">Your application reference number</p>
        <p className="mt-2 select-all text-[clamp(1.75rem,8vw,3.5rem)] font-bold leading-none tracking-tight tabular-nums">{reference}</p>
      </div>
      <p className="mt-5 text-soft">
        Keep this number for any conversation with us.
        {emailConfigured && " We are also sending it to your email address."}
      </p>
      <h2 className="mt-12 text-2xl font-semibold tracking-tight">What happens next</h2>
      <p className="mt-3 max-w-xl text-lg text-soft">
        Our team reviews every submission. If your business is shortlisted, we will contact you for verification and a
        short consultation. Applying does not guarantee selection.
      </p>
      <p className="mt-4 max-w-xl text-lg text-soft">
        We will never ask you to pay to be selected. If anyone does, tell us at{" "}
        <a className="link" href={`mailto:${company.email}`}>{company.email}</a>.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <a href={company.website} className="btn btn-brand">Visit 4kmedia.in</a>
        <Link href="/" className="btn btn-ghost">Back to the program</Link>
      </div>
    </div>
  );
}
