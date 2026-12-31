import type { Values } from "./fields.ts";

export const criteria = [
  { key: "business_verification", label: "Business verification", weight: 20 },
  { key: "operational_status", label: "Operational status", weight: 15 },
  { key: "credibility", label: "Business credibility", weight: 15 },
  { key: "content_readiness", label: "Content readiness", weight: 10 },
  { key: "website_requirements", label: "Website requirements", weight: 15 },
  { key: "growth_potential", label: "Growth potential", weight: 15 },
  { key: "consultation_commitment", label: "Consultation commitment", weight: 10 },
] as const;

export type CriterionKey = (typeof criteria)[number]["key"];
/** `ratio` is 0–1 of the criterion's weight; null means a person has to judge it. */
export type Suggestion = Record<CriterionKey, { ratio: number | null; why: string }>;

/**
 * A starting point for the reviewer, never a decision. It uses only what the
 * applicant claimed. Turnover, budget and interest in paid services are
 * deliberately ignored: they must not influence selection.
 */
export function suggestScore(a: Values, now = new Date()): Suggestion {
  const readiness = (["brandAssets", "contentStatus", "imagesStatus"] as const).map((k): number =>
    a[k] === "ready" ? 1 : a[k] === "partly_ready" ? 0.5 : 0,
  );
  const age = now.getFullYear() - Number(a.establishedYear);
  const presence = ["websiteUrl", "googleBusinessUrl", "instagramUrl", "facebookUrl", "linkedinUrl"].filter((k) => a[k]).length;
  const claims = [a.gstRegistered === "yes" && "GSTIN", a.udyamStatus === "registered" && "Udyam"].filter(Boolean);
  const status = String(a.operationalStatus);

  return {
    business_verification: {
      ratio: claims.length ? 0.5 : 0.25,
      why: `${claims.length ? `Claims ${claims.join(" and ")}` : "Names another registration"}. Unverified, so capped at half until you check it.`,
    },
    operational_status: {
      ratio: { fully_operational: 1, seasonal: 0.7, recently_started_trading: 0.6, partly_paused: 0.3 }[status] ?? 0,
      why: "From the applicant's stated operating status.",
    },
    credibility: {
      ratio: Math.min(1, (age >= 5 ? 0.6 : age >= 2 ? 0.45 : 0.25) + Math.min(presence, 4) * 0.1),
      why: `Established ${a.establishedYear}; ${presence} public profile${presence === 1 ? "" : "s"} given.`,
    },
    content_readiness: {
      ratio: readiness.reduce((x, y) => x + y, 0) / 3,
      why: "Logo, text and image readiness.",
    },
    website_requirements: { ratio: null, why: "Judge whether the request fits the static website scope." },
    growth_potential: { ratio: null, why: "Judge from the business goals answers." },
    consultation_commitment: {
      ratio: a.consultation === "yes" ? 1 : 0,
      why: a.consultation === "yes" ? "Available for a consultation." : "Said they are not available for a consultation.",
    },
  };
}
