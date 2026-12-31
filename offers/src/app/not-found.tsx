import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-28">
      <h1 className="section-title">We couldn&rsquo;t find that page.</h1>
      <p className="mt-5 text-lg text-soft">The link may be old or mistyped.</p>
      <Link href="/" className="btn btn-brand mt-9">Go to the program page</Link>
    </main>
  );
}
