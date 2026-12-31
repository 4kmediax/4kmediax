import type { Metadata } from "next";
import { ApplicationForm } from "@/components/apply/ApplicationForm";

export const metadata: Metadata = {
  title: "Apply for the Free Website Program 2027",
  description: "Check your eligibility and apply for a professionally developed business website with zero development cost and one year of free hosting.",
  alternates: { canonical: "/apply" },
};

export default function ApplyPage() {
  return (
    <>
      <ApplicationForm />
      <noscript><p className="p-5">This form needs JavaScript. Please enable it, or write to team@4kmedia.in.</p></noscript>
    </>
  );
}
