import { z } from "zod";
import { NOT_REGISTERED, TERMS_CONSENT, allFields, declarations, isVisible, optionalConsents, steps, type Field, type Values } from "./fields.ts";

const GSTIN = /^[0-3]\d[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Format and check-digit test only. This does not consult any government record. */
export function isGstinFormat(value: string): boolean {
  if (!GSTIN.test(value)) return false;
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const n = chars.indexOf(value[i]) * (i % 2 ? 2 : 1);
    sum += Math.floor(n / 36) + (n % 36);
  }
  return chars[(36 - (sum % 36)) % 36] === value[14];
}

/** Returns the bare 10-digit number, or null. */
export function normaliseMobile(value: string): string | null {
  const digits = value.replace(/[\s\-().]/g, "").replace(/^(\+91|0091|91(?=\d{10}$)|0)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function normaliseUrl(value: string): string | null {
  const v = value.trim();
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    return isHostname(url.hostname) ? url.toString() : null;
  } catch {
    return null;
  }
}

const isHostname = (h: string) => /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/i.test(h);

export function normaliseDomain(value: string): string | null {
  const url = normaliseUrl(value);
  return url ? new URL(url).hostname.replace(/^www\./, "") : null;
}

const URL_HOSTS: Record<string, { hosts: RegExp; name: string }> = {
  instagramUrl: { hosts: /(^|\.)instagram\.com$/, name: "Instagram" },
  facebookUrl: { hosts: /(^|\.)(facebook\.com|fb\.com|fb\.me)$/, name: "Facebook" },
  linkedinUrl: { hosts: /(^|\.)linkedin\.com$/, name: "LinkedIn" },
  googleBusinessUrl: { hosts: /(^|\.)(google\.[a-z.]+|goo\.gl|g\.page|g\.co)$/, name: "Google" },
};

const MIN_LENGTH: Record<string, number> = {
  fullName: 2, designation: 2, registeredName: 2, city: 2,
  description: 30, whyWebsite: 30, challenges: 20, expectedResults: 20, whySelect: 30,
};

type Result = { value: unknown } | { error: string };

function checkField(f: Field, raw: unknown): Result {
  if (f.type === "checkbox") return { value: raw === true };

  if (f.type === "checkboxes") {
    const chosen = Array.isArray(raw) ? raw : [];
    const valid = f.options!.map((o) => o.value).filter((v) => chosen.includes(v));
    if (valid.length !== new Set(chosen).size) return { error: "Choose from the options listed." };
    if (!f.optional && valid.length === 0) return { error: "Choose at least one." };
    return { value: valid };
  }

  const text = typeof raw === "string" ? raw.trim() : typeof raw === "number" ? String(raw) : "";
  if (!text) {
    if (f.optional) return { value: "" };
    return { error: f.type === "radio" || f.type === "select" ? "Choose an option." : `Enter ${fieldNoun(f)}.` };
  }
  if (f.options) {
    return f.options.some((o) => o.value === text) ? { value: text } : { error: "Choose from the options listed." };
  }
  if (text.length > (f.maxLength ?? 200)) return { error: `Keep this under ${f.maxLength ?? 200} characters.` };
  const min = MIN_LENGTH[f.name];
  if (min && text.length < min) {
    return { error: f.type === "textarea" ? `Add a little more detail (at least ${min} characters).` : `Enter ${fieldNoun(f)}.` };
  }

  switch (f.name) {
    case "mobile":
    case "whatsapp": {
      const n = normaliseMobile(text);
      return n ? { value: n } : { error: "Enter a 10-digit Indian mobile number." };
    }
    case "email":
      return z.email().safeParse(text).success ? { value: text.toLowerCase() } : { error: "Enter an email address like name@business.in." };
    case "establishedYear": {
      const y = Number(text);
      const now = new Date().getFullYear();
      return Number.isInteger(y) && y >= 1800 && y <= now ? { value: y } : { error: `Enter a year between 1800 and ${now}.` };
    }
    case "gstin": {
      const g = text.toUpperCase().replace(/\s/g, "");
      return isGstinFormat(g) ? { value: g } : { error: "This doesn't match the GSTIN format. Check all 15 characters." };
    }
    case "domainName": {
      const d = normaliseDomain(text);
      return d ? { value: d } : { error: "Enter a domain like yourbusiness.in." };
    }
  }
  if (f.type === "url") {
    const u = normaliseUrl(text);
    if (!u) return { error: "Enter a full web address, like https://yourbusiness.in." };
    const rule = URL_HOSTS[f.name];
    if (rule && !rule.hosts.test(new URL(u).hostname)) return { error: `Enter a ${rule.name} link.` };
    return { value: u };
  }
  return { value: text };
}

function fieldNoun(f: Field) {
  if (f.type === "textarea") return "an answer";
  if (f.name === "gstin") return "your GSTIN";
  if (f.name === "domainName") return "your domain name";
  const l = f.label.charAt(0).toLowerCase() + f.label.slice(1);
  return (f.name === "registeredName" ? "the " : "your ") + l.replace(/^linkedIn/, "LinkedIn").replace(/^whatsApp/, "WhatsApp");
}

/** Validates one step. Hidden fields are dropped, so stale answers are never stored. */
const stepSchema = (fields: Field[]) =>
  z.record(z.string(), z.unknown()).transform((input: Values, ctx) => {
    const out: Values = {};
    for (const f of fields) {
      if (!isVisible(f, input)) continue;
      const r = checkField(f, input[f.name]);
      if ("error" in r) ctx.addIssue({ code: "custom", path: [f.name], message: r.error });
      else out[f.name] = r.value;
    }
    return out;
  });

const declarationSchema = z.record(z.string(), z.unknown()).transform((input: Values, ctx) => {
  const out: Values = {};
  for (const name of [...declarations.map((d) => d.name), TERMS_CONSENT]) {
    if (input[name] !== true) ctx.addIssue({ code: "custom", path: [name], message: "Please confirm this to continue." });
    out[name] = true;
  }
  for (const c of optionalConsents) out[c.name] = input[c.name] === true;
  return out;
});

/** One schema per screen; the last is the review and declaration screen. */
export const stepSchemas = [...steps.map((s) => stepSchema(s.fields)), declarationSchema];

export const eligibilityQuestions = steps[0].fields;
const registration = allFields.find((f) => f.name === "alternativeProof")!;

/** Names of the eligibility rules these answers break. Saying "registered" and then naming no registration breaks `hasProof`. */
export const failedEligibility = (v: Values) =>
  eligibilityQuestions
    .filter((f) => v[f.name] === "no" ||
      (f.name === "hasProof" && isVisible(registration, v) && v[registration.name] === NOT_REGISTERED))
    .map((f) => f.name);

export type ParsedApplication =
  | { ok: true; answers: Values; consents: Record<string, boolean> }
  | { ok: false; reason: "ineligible" | "invalid"; errors: Record<string, string>; step: number };

/** Validates the complete application. Used on the server as the source of truth. */
export function parseApplication(input: unknown): ParsedApplication {
  const answers: Values = {};
  const errors: Record<string, string> = {};
  let consents: Record<string, boolean> = {};
  let firstBadStep = -1;
  stepSchemas.forEach((schema, i) => {
    const r = schema.safeParse(input);
    if (r.success) {
      if (i === stepSchemas.length - 1) consents = r.data as Record<string, boolean>;
      else Object.assign(answers, r.data);
      return;
    }
    if (firstBadStep < 0) firstBadStep = i;
    for (const issue of r.error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
  });
  if (firstBadStep >= 0) return { ok: false, reason: "invalid", errors, step: firstBadStep };
  if (failedEligibility(answers).length) return { ok: false, reason: "ineligible", errors: {}, step: 0 };
  // Applicants without a website are not asked; they can only want a new one.
  answers.projectType ??= "new";
  return { ok: true, answers, consents };
}
