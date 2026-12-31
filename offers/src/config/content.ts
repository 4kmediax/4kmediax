import { campaign, terms } from "./campaign.ts";

export const eligibility = [
  { title: "You run an active business.", text: "It has to be trading today, not planned." },
  { title: "Your business is formally registered.", text: "For example GST, Udyam, Shop and Establishment, partnership, LLP or company registration." },
  { title: "You’re the owner or an authorised decision-maker.", text: "Applications have to come from someone who can act for the business." },
  { title: "You own a domain or are willing to buy one.", text: "The domain stays yours, and so does its renewal." },
  { title: "You can supply business information, copy and images.", text: "Your business details, photos and brand assets." },
  { title: "You can join a 15-minute verification consultation.", text: "Only if you are shortlisted." },
];

export const structures = ["Sole proprietorships", "Partnerships", "LLPs", "OPCs", "Companies"];

export const steps = [
  { title: "Check eligibility", text: "Confirm that your business meets the criteria." },
  { title: "Submit application", text: "Tell us what you do and what your customers need." },
  { title: "Business verification", text: "Our team checks your business and registration details." },
  { title: "Consultation", text: "Shortlisted applicants join a 15-minute call." },
  { title: "Final selection", text: "We choose five businesses based on fit and readiness." },
  { title: "Website development", text: "We build your site using the content you provide." },
  { title: "Website launch", text: "Your website goes live on your own domain." },
];

export const excluded = [
  "E-commerce functionality",
  "Databases",
  "Login systems",
  "Advanced integrations",
  "Major redesigns after launch",
];

export type Faq = { q: string; a: string; pending?: boolean };

export const faqs: Faq[] = [
  {
    q: "Is the website completely free?",
    a: "Yes. Selected businesses pay nothing for development of the agreed static website, and hosting is complimentary for one year. You pay for your own domain and its renewals.",
  },
  {
    q: "Who is eligible?",
    a: "Owners or authorised decision-makers of a genuine, operating business that is formally registered. Registered sole proprietorships, partnerships, LLPs, OPCs and companies can all apply. Unregistered businesses and individuals without an operational business are not eligible.",
  },
  {
    q: "Can an existing website be redesigned?",
    a: "Yes. You can apply for a brand-new website or a redesign of the one you have. Choose the option that fits during the application.",
  },
  {
    q: "Do I need GST registration?",
    a: "No, but your business must be registered. We also accept Udyam, Shop and Establishment, partnership, LLP and company registration. Tell us which you have when you apply.",
  },
  {
    q: "Who pays for the domain?",
    a: "You do. Buying and renewing the domain is your responsibility, and the domain belongs to you.",
  },
  {
    q: "What does one-year free hosting include?",
    a: "Hosting for your selected website for one year at no charge. Domain registration and renewal are not part of it.",
  },
  {
    q: "Are technical fixes and updates included?",
    a: `Yes, minor content updates and technical bug fixes are included.${
      terms.minorUpdatesLimit ? ` ${terms.minorUpdatesLimit}.` : " The exact limit on updates is being finalised and will be published in the Program Guidelines."
    } Major redesigns and new functionality are not included.`,
    pending: !terms.minorUpdatesLimit,
  },
  {
    q: "What happens after one year?",
    a: terms.hostingRenewalPolicy ??
      "The hosting renewal policy is being finalised and will be published in the Program Guidelines. Your domain remains yours either way.",
    pending: !terms.hostingRenewalPolicy,
  },
  {
    q: "Are e-commerce websites included?",
    a: "No. The program covers static websites. Online stores, databases, login systems and advanced integrations are outside the offer unless separately approved.",
  },
  {
    q: "How are the five businesses selected?",
    a: "Our team reviews each application by hand, looking at business verification, operating status, credibility, content readiness, website requirements, growth potential and commitment to the consultation. It is not a lucky draw, and applying does not guarantee selection.",
  },
  {
    q: "Am I required to purchase additional services?",
    a: "No. The questions about future services are optional, and your answers there do not affect selection.",
  },
];

export const nav = [
  { href: "/#program", label: "The Program" },
  { href: "/#eligibility", label: "Eligibility" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#terms", label: "Terms" },
  { href: "/#faqs", label: "FAQs" },
];

export const seo = {
  title: "Free Website Program 2027 for Businesses | 4KMEDIA",
  description: `4KMEDIA is selecting ${campaign.places} eligible Indian businesses for a professionally developed website at zero development cost, with one year of free hosting. Check your eligibility and apply.`,
};
