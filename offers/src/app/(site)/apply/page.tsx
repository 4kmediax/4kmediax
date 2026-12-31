import type { Metadata } from "next";
import { ApplicationForm } from "@/components/apply/ApplicationForm";
import { campaign } from "@/config/campaign";

export const metadata: Metadata = {
  title: "Apply for the Free Website Program 2027",
  description: "Check your eligibility and apply for a professionally developed business website with zero development cost and one year of free hosting.",
  alternates: { canonical: "/apply" },
};

export default function ApplyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
      <h1 className="mb-8 font-medium text-brand">Apply to the {campaign.name}</h1>
      <ApplicationForm />
      <noscript><p>This form needs JavaScript. Please enable it, or write to team@4kmedia.in.</p></noscript>
    </div>
  );
}
