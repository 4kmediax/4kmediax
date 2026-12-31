import type { Metadata } from "next";
import { Document } from "@/components/site/Document";
import { campaign, company, terms } from "@/config/campaign";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How 4KMEDIA LLP collects, uses and protects information submitted to the Free Website Program 2027.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <Document
      title="Privacy Policy"
      intro={`This policy covers information you share with ${company.name} through the ${campaign.name}.`}
      sections={[
        { title: "What we collect", body: (<>
          <ul>
            <li>Your name, role, phone and WhatsApp numbers, email address and preferred contact time</li>
            <li>Details of your business, including registration type, GSTIN if you have one, location, size and, optionally, turnover range</li>
            <li>Your online presence, website requirements and business goals</li>
            <li>The confirmations and optional consents you give, with the time and the version of this policy</li>
            <li>Campaign details, such as the link or advert that brought you here</li>
            <li>A one-way coded form of your IP address, used to prevent abuse</li>
          </ul>
          <p>We do not ask for documents in the application. If you do not meet the eligibility criteria at step one, we record only an anonymous count.</p>
        </>) },
        { title: "Why we use it", body: (
          <ul>
            <li>To assess your application and contact you about it</li>
            <li>To verify shortlisted businesses</li>
            <li>To deliver the website if you are selected</li>
            <li>To contact you about other services, only if you opted in</li>
          </ul>
        ) },
        { title: "Who can see it", body: (<>
          <p>Authorised 4KMEDIA staff can see applications. We also use service providers to run the program: website hosting, database hosting, email delivery and customer relationship management. We do not sell your information.</p>
        </>) },
        { title: "Cookies and storage", body: (<>
          <p>While you fill in the form, your answers are kept in this browser tab so that a refresh does not lose them. They are cleared when you submit or close the tab. A cookie keeps your reference number for one day.</p>
          <p>We may use Google Analytics and Meta Pixel to understand how the page is used and which campaigns work. We do not send them what you type in the form.</p>
        </>) },
        { title: "How long we keep it", body: <p>{terms.dataRetention ?? "The retention period is being finalised and will be published here. You can ask us to delete your application at any time."}</p> },
        { title: "Your rights", body: <p>You can ask to see, correct or delete your information, or withdraw a consent, by writing to <a href={`mailto:${company.email}`}>{company.email}</a> with your reference number.</p> },
        { title: "Contact and grievances", body: <p>{company.name}, {company.address}. Email <a href={`mailto:${company.email}`}>{company.email}</a>. Our <a href={`${company.website}/privacy/`}>main privacy policy</a> names our Grievance Officer.</p> },
      ]}
    />
  );
}
