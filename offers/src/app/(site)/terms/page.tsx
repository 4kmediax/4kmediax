import type { Metadata } from "next";
import Link from "next/link";
import { Document } from "@/components/site/Document";
import { campaign, company, terms } from "@/config/campaign";
import { excluded } from "@/config/content";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for the 4KMEDIA Free Website Program 2027.",
  alternates: { canonical: "/terms" },
};

const Pending = ({ value, topic }: { value: string | null; topic: string }) => (
  <p>{value ?? `The ${topic} is being finalised and will be published here and in the Program Guidelines.`}</p>
);

export default function Terms() {
  return (
    <Document
      title="Terms of Service"
      art="terms"
      intro={`These terms apply to the ${campaign.name}, run by ${company.name}.`}
      sections={[
        { title: "The offer", body: (<>
          <p>{company.name} will select up to five eligible businesses to receive development of a static website, either new or a redesign, at no development cost. The offer includes one year of complimentary hosting, minor content updates and technical bug fixes.</p>
          <p>The offer does not include {excluded.map((e) => e.replace(/^(E-|D|L|A|M)/, (c) => c.toLowerCase())).join(", ")}, unless 4KMEDIA separately approves it.</p>
        </>) },
        { title: "Eligibility", body: <p>Applicants must represent a genuine, operating business, hold valid registration or acceptable business proof, and be its owner or an authorised decision-maker. Full criteria are in the <Link href="/guidelines">Program Guidelines</Link>.</p> },
        { title: "Applications and selection", body: (<>
          <p>Each business can apply once. A second application with the same email, mobile number, GSTIN or domain is not accepted.</p>
          <p>Submitting an application does not guarantee selection. Every application is reviewed by a person. 4KMEDIA may ask shortlisted businesses for supporting proof and a short consultation.</p>
          <p>Inaccurate or misleading information may lead to an application being declined.</p>
        </>) },
        { title: "No purchase required", body: <p>There is no fee to apply or to be selected. Buying other services from 4KMEDIA is not a condition of receiving the website.</p> },
        { title: "Domain", body: <p>The selected business owns its domain and is responsible for buying and renewing it.</p> },
        { title: "Your content", body: <p>You are responsible for having the right to use the text, images, logos and other material you provide.</p> },
        { title: "Hosting after the first year", body: <Pending value={terms.hostingRenewalPolicy} topic="hosting expiry and renewal policy" /> },
        { title: "Limit on minor updates", body: <Pending value={terms.minorUpdatesLimit} topic="limit on minor updates" /> },
        { title: "Source code and ownership", body: (<>
          <Pending value={terms.sourceCodeHandover} topic="source code handover policy" />
          <Pending value={terms.ownershipAndMigration} topic="website ownership and migration policy" />
        </>) },
        { title: "Portfolio use", body: <p>4KMEDIA will show a selected website in its portfolio only if the business has given permission. This is optional and does not affect the application.</p> },
        { title: "Contact", body: <p>{company.name}, {company.address}. Email <a href={`mailto:${company.email}`}>{company.email}</a>.</p> },
      ]}
    />
  );
}
