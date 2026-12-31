import { describe, expect, it } from "vitest";
import { isGstinFormat, normaliseDomain, normaliseMobile, normaliseUrl, parseApplication } from "@/lib/application/schema";
import { validApplication as valid } from "./fixture";

const parse = (over: Record<string, unknown> = {}) => parseApplication({ ...valid, ...over });
const errorsOf = (over: Record<string, unknown>) => {
  const r = parse(over);
  return r.ok ? {} : r.errors;
};

describe("parseApplication", () => {
  it("accepts and normalises a complete application", () => {
    const r = parse();
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    expect(r.answers).toMatchObject({
      mobile: "9876543210", email: "applicant@example.in", gstin: "27AAPFU0939F1ZV", domainName: "example.in",
      websiteUrl: "https://example.in/", establishedYear: 2019,
    });
    expect(r.consents).toMatchObject({ confirmTerms: true, consentMarketing: false, consentPortfolio: true });
  });

  it("drops unknown keys and answers to hidden questions", () => {
    const r = parse({ status: "selected", gstRegistered: "no", hasWebsite: "no" });
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    expect(r.answers).not.toHaveProperty("status");
    expect(r.answers).not.toHaveProperty("gstin");
    expect(r.answers).not.toHaveProperty("websiteUrl");
    expect(r.answers.projectType).toBe("new");
  });

  it("refuses an ineligible applicant even when everything else is valid", () => {
    expect(parse({ operational: "no" })).toMatchObject({ ok: false, reason: "ineligible" });
  });

  it("accepts only registered businesses", () => {
    const none = { gstRegistered: "no", udyamStatus: "not_registered" };
    expect(errorsOf(none)).toHaveProperty("alternativeProof");
    expect(errorsOf({ ...none, alternativeProof: "trade_licence" })).toHaveProperty("alternativeProof");
    expect(parse({ ...none, alternativeProof: "none" })).toMatchObject({ ok: false, reason: "ineligible" });
    expect(parse({ hasProof: "no" })).toMatchObject({ ok: false, reason: "ineligible" });
    expect(parse({ ...none, alternativeProof: "registered_partnership_firm" }).ok).toBe(true);
    // A leftover "None of these" does not count once another registration is given.
    expect(parse({ alternativeProof: "none" }).ok).toBe(true);
    expect(parse({ ...none, udyamStatus: "registered", alternativeProof: "none" }).ok).toBe(true);
  });

  it("requires every mandatory declaration but no optional consent", () => {
    expect(errorsOf({ confirmTerms: false })).toHaveProperty("confirmTerms");
    expect(errorsOf({ confirmScope: "true" })).toHaveProperty("confirmScope");
    expect(parse({ consentMarketing: false, consentPortfolio: false }).ok).toBe(true);
  });

  it("leaves future services entirely optional", () => {
    expect(parse({ futureServices: undefined, marketingBudget: undefined, notInterested: undefined }).ok).toBe(true);
  });

  it.each([
    [{ pages: [] }, "pages"],
    [{ pages: ["home", "admin"] }, "pages"],
    [{ businessType: "trust_me" }, "businessType"],
    [{ websiteUrl: "javascript:alert(1)" }, "websiteUrl"],
    [{ instagramUrl: "https://instagram.com.evil.example/x" }, "instagramUrl"],
    [{ email: "not-an-email" }, "email"],
    [{ establishedYear: "3000" }, "establishedYear"],
    [{ whySelect: "x".repeat(1001) }, "whySelect"],
    [{ whatsappDifferent: true, whatsapp: "123" }, "whatsapp"],
  ])("rejects %j", (over, field) => expect(errorsOf(over)).toHaveProperty(field));

  it.each([null, undefined, "x", 5, []])("does not throw on %j", (v) => expect(parseApplication(v).ok).toBe(false));
});

describe("formats", () => {
  it("checks the GSTIN check digit", () => {
    expect(isGstinFormat("27AAPFU0939F1ZV")).toBe(true);
    expect(isGstinFormat("27AAPFU0939F1ZW")).toBe(false);
    expect(isGstinFormat("27AAPFU0939F1Z")).toBe(false);
  });
  it.each(["9876543210", "+919876543210", "09876543210", "919876543210", "98765-43210"])("reads mobile %s", (m) =>
    expect(normaliseMobile(m)).toBe("9876543210"));
  it.each(["1234567890", "987654321", "+14155550100", ""])("rejects mobile %s", (m) => expect(normaliseMobile(m)).toBeNull());
  it("only allows public web addresses", () => {
    for (const bad of ["ftp://a.in", "http://localhost", "http://10.0.0.1", "https://u:p@a.in", "just text"]) expect(normaliseUrl(bad)).toBeNull();
    expect(normaliseDomain("WWW.Shop.co.in")).toBe("shop.co.in");
  });
});
