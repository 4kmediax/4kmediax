/**
 * Declarative description of the application form. The form, the review screen,
 * the admin detail view and the CSV export all read from here, so a label or
 * option is only ever written once.
 */
export type Option = { value: string; label: string };
export type Values = Record<string, unknown>;

export type Field = {
  name: string;
  label: string;
  type: "text" | "tel" | "email" | "url" | "number" | "textarea" | "select" | "radio" | "checkboxes" | "checkbox";
  options?: Option[];
  hint?: string;
  optional?: boolean;
  autoComplete?: string;
  inputMode?: "numeric" | "tel" | "email" | "url";
  maxLength?: number;
  half?: boolean;
  /** Field is shown, validated and stored only when this returns true. */
  when?: (v: Values) => boolean;
};

export type Step = { id: string; title: string; intro: string; fields: Field[] };

const opts = (...labels: string[]): Option[] =>
  labels.map((label) => ({ label, value: label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") }));

const yesNo = opts("Yes", "No");

export const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];

/** Choosing this ends the application: only registered businesses may apply. */
export const NOT_REGISTERED = "none";

export const steps: Step[] = [
  {
    id: "eligibility",
    title: "Eligibility check",
    intro: "Five quick questions to make sure the program fits your business.",
    fields: [
      { name: "operational", label: "Is your business currently operational?", type: "radio", options: yesNo },
      { name: "authorized", label: "Are you a business owner or authorised decision-maker?", type: "radio", options: yesNo },
      { name: "hasProof", label: "Is your business formally registered?", type: "radio", options: yesNo, hint: "For example GST, Udyam, partnership, LLP or company registration" },
      { name: "hasDomain", label: "Do you own a domain, or are you willing to purchase one?", type: "radio", options: yesNo },
      { name: "canProvideContent", label: "Can you provide business information, content and images?", type: "radio", options: yesNo },
    ],
  },
  {
    id: "personal",
    title: "About you",
    intro: "Who should we speak to if your business is shortlisted?",
    fields: [
      { name: "fullName", label: "Full name", type: "text", autoComplete: "name", maxLength: 100, half: true },
      { name: "designation", label: "Designation", type: "text", autoComplete: "organization-title", maxLength: 80, half: true, hint: "For example, Founder or Managing Partner" },
      { name: "mobile", label: "Mobile number", type: "tel", autoComplete: "tel", inputMode: "tel", maxLength: 20, half: true, hint: "10-digit Indian mobile number" },
      { name: "email", label: "Email address", type: "email", autoComplete: "email", inputMode: "email", maxLength: 160, half: true },
      { name: "whatsappDifferent", label: "My WhatsApp number is different", type: "checkbox", optional: true },
      { name: "whatsapp", label: "WhatsApp number", type: "tel", inputMode: "tel", maxLength: 20, when: (v) => v.whatsappDifferent === true },
      { name: "contactTime", label: "Preferred contact time", type: "radio", options: opts("Morning (9 AM–12 PM)", "Afternoon (12–3 PM)", "Evening (3–6 PM)", "Any time") },
    ],
  },
  {
    id: "business",
    title: "Your business",
    intro: "The basics, as they appear on your registration.",
    fields: [
      { name: "registeredName", label: "Registered business name", type: "text", autoComplete: "organization", maxLength: 160, half: true },
      { name: "brandName", label: "Brand name", type: "text", optional: true, maxLength: 120, half: true, hint: "If customers know you by a different name" },
      { name: "businessType", label: "Business registration type", type: "select", half: true, options: opts("Sole proprietorship", "Partnership", "LLP", "One Person Company (OPC)", "Private limited company", "Public limited company", "Other registered business") },
      { name: "establishedYear", label: "Year established", type: "number", inputMode: "numeric", maxLength: 4, half: true },
      { name: "industry", label: "Industry", type: "select", half: true, options: opts("Retail", "Manufacturing", "Healthcare", "Education and training", "Hospitality and food", "Real estate and construction", "Professional services", "Beauty and wellness", "Travel and tourism", "Logistics and transport", "Technology", "Agriculture", "Arts, media and events", "Other") },
      { name: "employees", label: "Number of employees", type: "select", half: true, options: opts("Just me", "2–10", "11–50", "51–200", "More than 200") },
      { name: "description", label: "What does your business do?", type: "textarea", maxLength: 1000, hint: "What you sell, and who buys it" },
      { name: "city", label: "City", type: "text", autoComplete: "address-level2", maxLength: 80, half: true },
      { name: "state", label: "State or union territory", type: "select", half: true, options: STATES.map((s) => ({ value: s, label: s })) },
      { name: "turnover", label: "Annual turnover range", type: "select", optional: true, options: opts("Under ₹10 lakh", "₹10–40 lakh", "₹40 lakh–₹1 crore", "₹1–5 crore", "Above ₹5 crore", "Prefer not to say") },
    ],
  },
  {
    id: "verification",
    title: "Business verification",
    intro: "Only tell us what you have. We ask for documents later, and only from shortlisted businesses.",
    fields: [
      { name: "gstRegistered", label: "Is the business GST registered?", type: "radio", options: yesNo },
      { name: "gstin", label: "GSTIN", type: "text", maxLength: 15, hint: "15 characters. We check the format only, not government records.", when: (v) => v.gstRegistered === "yes" },
      { name: "udyamStatus", label: "Udyam (MSME) registration", type: "radio", options: opts("Registered", "Applied for", "Not registered") },
      {
        name: "alternativeProof", label: "Which registration does the business hold?", type: "select",
        options: [
          ...opts("Certificate of incorporation (company or LLP)", "Registered partnership firm", "Shop and Establishment registration"),
          { value: NOT_REGISTERED, label: "None of these" },
        ],
        when: (v) => v.gstRegistered === "no" && v.udyamStatus !== "registered",
      },
      { name: "operationalStatus", label: "Current operational status", type: "radio", options: opts("Fully operational", "Seasonal", "Recently started trading", "Partly paused") },
    ],
  },
  {
    id: "digital",
    title: "Digital presence",
    intro: "Where can people find your business online today?",
    fields: [
      { name: "hasWebsite", label: "Do you have a website already?", type: "radio", options: yesNo },
      { name: "websiteUrl", label: "Website address", type: "url", inputMode: "url", maxLength: 300, when: (v) => v.hasWebsite === "yes" },
      { name: "projectType", label: "What would you like?", type: "radio", options: [{ value: "redesign", label: "Website redesign" }, { value: "new", label: "New website" }], when: (v) => v.hasWebsite === "yes" },
      { name: "domainStatus", label: "Domain ownership", type: "radio", options: [{ value: "own", label: "I own a domain" }, { value: "will_purchase", label: "I will purchase one" }] },
      { name: "domainName", label: "Domain name", type: "text", inputMode: "url", maxLength: 253, hint: "For example, yourbusiness.in", when: (v) => v.domainStatus === "own" },
      { name: "googleBusinessUrl", label: "Google Business Profile URL", type: "url", inputMode: "url", optional: true, maxLength: 300, half: true },
      { name: "instagramUrl", label: "Instagram URL", type: "url", inputMode: "url", optional: true, maxLength: 300, half: true },
      { name: "facebookUrl", label: "Facebook URL", type: "url", inputMode: "url", optional: true, maxLength: 300, half: true },
      { name: "linkedinUrl", label: "LinkedIn business page URL", type: "url", inputMode: "url", optional: true, maxLength: 300, half: true },
    ],
  },
  {
    id: "requirements",
    title: "Website requirements",
    intro: "A first idea is enough. We confirm the final scope together if you are selected.",
    fields: [
      { name: "websiteType", label: "Website type", type: "select", options: opts("Corporate website", "Business website", "Professional services website", "Product showcase", "Portfolio", "Landing page") },
      { name: "pages", label: "Pages you need", type: "checkboxes", options: opts("Home", "About", "Services", "Products", "Portfolio", "Contact") },
      { name: "features", label: "Features you would like", type: "checkboxes", optional: true, hint: "Subject to the approved scope", options: opts("WhatsApp integration", "Contact form", "Social links", "Google Maps", "Click-to-call", "Image gallery") },
      { name: "brandAssets", label: "Logo and brand assets", type: "radio", options: opts("Ready", "Partly ready", "Not available") },
      { name: "contentStatus", label: "Business content (text)", type: "radio", options: opts("Ready", "Partly ready", "Not available") },
      { name: "imagesStatus", label: "Images", type: "radio", options: opts("Ready", "Partly ready", "Not available") },
      { name: "launchTimeline", label: "When would you like to launch?", type: "select", hint: "Your preference, not a commitment from us", options: opts("As soon as possible", "Within 1–2 months", "Within 3–6 months", "Flexible") },
    ],
  },
  {
    id: "goals",
    title: "Business goals",
    intro: "This is the part our team reads most closely. Plain and specific beats polished.",
    fields: [
      { name: "whyWebsite", label: "Why does your business need a website?", type: "textarea", maxLength: 1000 },
      { name: "challenges", label: "What business challenges are you facing?", type: "textarea", maxLength: 1000 },
      { name: "expectedResults", label: "What results do you expect?", type: "textarea", maxLength: 1000 },
      { name: "whySelect", label: "Why should 4KMEDIA select your business?", type: "textarea", maxLength: 1000 },
      { name: "consultation", label: "Are you available for a 15-minute consultation?", type: "radio", options: yesNo },
    ],
  },
  {
    id: "future",
    title: "Future services",
    intro: "Entirely optional. Your answers here do not affect selection, and you never have to buy anything.",
    fields: [
      { name: "notInterested", label: "Not interested currently", type: "checkbox", optional: true },
      { name: "futureServices", label: "Services you may need later", type: "checkboxes", optional: true, options: opts("Social media management", "Digital marketing", "Paid advertising", "Branding", "E-commerce development", "Custom software development", "Website maintenance"), when: (v) => v.notInterested !== true },
      { name: "marketingBudget", label: "Estimated monthly marketing budget", type: "select", optional: true, options: opts("Under ₹10,000", "₹10,000–25,000", "₹25,000–50,000", "₹50,000–1 lakh", "Above ₹1 lakh", "Not decided"), when: (v) => v.notInterested !== true },
    ],
  },
];

export const declarations: { name: string; label: string }[] = [
  { name: "confirmAccurate", label: "The information I have provided is accurate." },
  { name: "confirmAuthorized", label: "I am an authorised representative of this business." },
  { name: "confirmNoGuarantee", label: "I understand that applying does not guarantee selection." },
  { name: "confirmDomain", label: "I understand that domain purchase and renewal are my responsibility." },
  { name: "confirmScope", label: "I accept the scope of the offer." },
];
export const TERMS_CONSENT = "confirmTerms";

export const optionalConsents: { name: string; label: string }[] = [
  { name: "consentMarketing", label: "4KMEDIA may contact me about other services and offers." },
  { name: "consentPortfolio", label: "If selected, 4KMEDIA may show my website in its portfolio." },
];

export const allFields = steps.flatMap((s) => s.fields);

export const isVisible = (f: Field, v: Values) => !f.when || f.when(v);

/** Human-readable answer, or null when the question was hidden or left blank. */
export function displayValue(f: Field, v: Values): string | null {
  if (!isVisible(f, v)) return null;
  const raw = v[f.name];
  const label = (x: unknown) => f.options?.find((o) => o.value === x)?.label ?? String(x);
  if (Array.isArray(raw)) return raw.length ? raw.map(label).join(", ") : null;
  if (typeof raw === "boolean") return raw ? "Yes" : null;
  if (raw === undefined || raw === null || raw === "") return null;
  return label(raw);
}
