import { campaign, terms } from "./campaign.ts";

export const eligibility = [
  { title: "Run a genuine, active business", text: "It has to be trading today, not planned." },
  { title: "Have business registration or proof", text: "GST registration works. So does other legitimate business proof." },
  { title: "Be the owner or decision-maker", text: "Or be formally authorised to act for the business." },
  { title: "Own a domain, or be ready to buy one", text: "The domain stays yours, and so does its renewal." },
  { title: "Provide your content and images", text: "Your business details, photos and brand assets." },
  { title: "Join a short verification consultation", text: "About 15 minutes, only if you are shortlisted." },
];

export const structures = ["Sole proprietorships", "Partnerships", "LLPs", "OPCs", "Companies"];

export const steps = [
  { title: "Check eligibility", text: "Five yes-or-no questions. You know straight away whether to continue." },
  { title: "Submit your application", text: "Tell us about the business and what the website needs to do. No documents at this stage." },
  { title: "Business verification", text: "If you are shortlisted, we ask for supporting proof through a secure process." },
  { title: "Consultation", text: "A 15-minute conversation about your goals, content and scope." },
  { title: "Final selection", text: "Our team reviews every shortlisted business and chooses five." },
  { title: "Website development", text: "We design and build the website using the content you provide." },
  { title: "Website launch", text: "Your site goes live on your own domain, with one year of hosting included." },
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
    a: "Owners or authorised decision-makers of a genuine, operating business with valid registration or acceptable business proof. Sole proprietorships, partnerships, LLPs, OPCs and companies can all apply. Individuals without an operational business are not eligible.",
  },
  {
    q: "Can an existing website be redesigned?",
    a: "Yes. You can apply for a brand-new website or a redesign of the one you have. Choose the option that fits during the application.",
  },
  {
    q: "Do I need GST registration?",
    a: "No. GST registration is accepted, and so is other legitimate business proof, such as Udyam registration or a Shop and Establishment licence. Tell us which you have when you apply.",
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
  { href: "/#program", label: "About the Program" },
  { href: "/#eligibility", label: "Eligibility" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#faqs", label: "FAQs" },
];

export const seo = {
  title: "Free Website Program 2027 for Businesses | 4KMEDIA",
  description: `4KMEDIA is selecting ${campaign.places} eligible Indian businesses for a professionally developed website at zero development cost, with one year of free hosting. Check your eligibility and apply.`,
};
