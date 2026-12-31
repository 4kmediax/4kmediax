/**
 * Single source of truth for the campaign.
 *
 * Anything set to `null` or `approved: false` is an unresolved commercial term.
 * The site never states a value for it: it is hidden, or described as "being
 * finalised". Fill it in once 4KMEDIA approves, then run `npm run launch-check`.
 */

type Pending<T> = T | null;

export const campaign = {
  id: "free-website-2027",
  name: "Free Website Program 2027",
  eyebrow: "4KMEDIA Business Growth Initiative 2027",
  year: 2027,
  places: 5,
  hostingYears: 1,
  /** Recorded with every consent. Change it whenever the terms or privacy text changes. */
  policyVersion: "2027-01-draft",
  /** While false, legal pages carry a "draft" notice. */
  legalApproved: false,
};

export const terms: {
  minimumOperatingMonths: Pending<number>;
  maximumPages: Pending<number>;
  minorUpdatesLimit: Pending<string>;
  hostingRenewalPolicy: Pending<string>;
  applicationDeadline: Pending<string>;
  selectionDate: Pending<string>;
  developmentTimeline: Pending<string>;
  sourceCodeHandover: Pending<string>;
  ownershipAndMigration: Pending<string>;
  dataRetention: Pending<string>;
} = {
  minimumOperatingMonths: null,
  maximumPages: null,
  /** e.g. "Up to N content edits per month" */
  minorUpdatesLimit: null,
  /** What happens to hosting after the first year, including any fee. */
  hostingRenewalPolicy: null,
  /** Human-readable, e.g. "31 March 2027" */
  applicationDeadline: null,
  selectionDate: null,
  developmentTimeline: null,
  sourceCodeHandover: null,
  ownershipAndMigration: null,
  /** How long unsuccessful applications are kept. */
  dataRetention: null,
};

/** Shown under "What you get" only once approved. */
export const extras: { label: string; approved: boolean }[] = [
  { label: "SSL certificate", approved: false },
  { label: "Basic on-page SEO setup", approved: false },
];

export type Project = {
  image: string;
  imageAlt: string;
  /** Leave out unless the client has authorised use of their name. */
  client?: string;
  industry: string;
  description: string;
  /** Leave out unless the client has authorised the link. */
  url?: string;
};

/**
 * Verified 4KMEDIA projects only. The portfolio section stays hidden while this
 * is empty. Put images in /public/portfolio.
 */
export const projects: Project[] = [];

export const company = {
  name: "4KMEDIA LLP",
  website: "https://www.4kmedia.in",
  servicesUrl: "https://www.4kmedia.in/services/",
  contactUrl: "https://www.4kmedia.in/contact/",
  email: "team@4kmedia.in",
  phone: "+91 99899 58238",
  phoneHref: "tel:+919989958238",
  hours: "Mon–Fri, 9 AM–6 PM IST",
  address: "WeWork RMZ Spire, 5th Floor, Silpa Gram Craft Village, HITEC City, Hyderabad, Telangana 500081",
  mapUrl: "https://maps.app.goo.gl/mhWYxQuozGBcxZ7G9",
  registration: "ACV-0899",
  social: [
    { label: "Instagram", href: "https://instagram.com/4kmediax" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/4kmedia-in" },
    { label: "YouTube", href: "https://youtube.com/@4kmediax" },
    { label: "WhatsApp", href: "https://wa.me/919989958238" },
  ],
};

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://offers.4kmedia.in").replace(/\/+$/, "");
