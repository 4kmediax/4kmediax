import type { Metadata } from "next";
import Link from "next/link";
import { Document } from "@/components/site/Document";
import { campaign, extras, terms } from "@/config/campaign";
import { eligibility, excluded, structures } from "@/config/content";
import { criteria } from "@/lib/application/scoring";

export const metadata: Metadata = {
  title: "Program Guidelines",
  description: "What the 4KMEDIA Free Website Program 2027 includes, who can apply and how the five businesses are selected.",
  alternates: { canonical: "/guidelines" },
};

const open = "Being finalised. We will publish it here.";
const rows: [string, string | null][] = [
  ["Application deadline", terms.applicationDeadline],
  ["Selection date", terms.selectionDate],
  ["Development timeline", terms.developmentTimeline],
  ["Minimum time in operation", terms.minimumOperatingMonths ? `${terms.minimumOperatingMonths} months` : null],
  ["Maximum pages", terms.maximumPages ? String(terms.maximumPages) : null],
  ["Minor updates limit", terms.minorUpdatesLimit],
  ["Hosting after the first year", terms.hostingRenewalPolicy],
  ["Source code handover", terms.sourceCodeHandover],
  ["Website ownership and migration", terms.ownershipAndMigration],
];

export default function Guidelines() {
  const approved = extras.filter((e) => e.approved);
  return (
    <Document
      title="Program Guidelines"
      art="team"
      intro={`The ${campaign.name} is a selective business growth initiative. This page sets out how it works.`}
      sections={[
        { title: "What is included", body: (
          <ul>
            <li>Development of a professional static website, new or redesigned, at no development cost</li>
            <li>Mobile-responsive design</li>
            <li>One year of complimentary hosting</li>
            <li>Minor content updates and technical bug fixes</li>
            {approved.map((e) => <li key={e.label}>{e.label}</li>)}
          </ul>
        ) },
        { title: "What is not included", body: (<>
          <ul>{excluded.map((e) => <li key={e}>{e}</li>)}<li>Domain purchase and renewal</li></ul>
          <p>Anything on this list needs separate approval from 4KMEDIA.</p>
        </>) },
        { title: "Who can apply", body: (<>
          <ul>{eligibility.map((e) => <li key={e.title}>{e.title} {e.text}</li>)}</ul>
          <p>Accepted structures: {structures.join(", ")}. Unregistered businesses and individuals without an operational business are not eligible.</p>
          <p>Each business can apply once.</p>
        </>) },
        { title: "How businesses are selected", body: (<>
          <p>Up to {campaign.places} businesses are selected. A person reviews every application using these criteria, scored out of 100:</p>
          <ul>{criteria.map((c) => <li key={c.key}>{c.label}: {c.weight}</li>)}</ul>
          <p>Scores support the review. They do not decide it. Interest in paid services, marketing budget and turnover are not part of the score.</p>
        </>) },
        { title: "Terms at a glance", body: (
          <dl className="divide-y divide-line border-y border-line">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-2 sm:gap-6"><dt className="text-white">{k}</dt><dd>{v ?? open}</dd></div>
            ))}
          </dl>
        ) },
        { title: "Your responsibilities", body: (
          <ul>
            <li>Own and renew your domain</li>
            <li>Provide accurate information, content and images you have the right to use</li>
            <li>Take part in verification and a short consultation if you are shortlisted</li>
          </ul>
        ) },
        { title: "Related documents", body: <p>Read the <Link href="/terms">Terms of Service</Link> and the <Link href="/privacy">Privacy Policy</Link>.</p> },
      ]}
    />
  );
}
