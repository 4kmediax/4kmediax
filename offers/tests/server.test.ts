import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "@/lib/admin/csv";
import { readFilters } from "@/lib/admin/query";
import { criteria, suggestScore } from "@/lib/application/scoring";
import { parseApplication } from "@/lib/application/schema";
import { toZohoRecord } from "@/lib/crm/zoho";
import { isReference } from "@/lib/reference";
import { cleanUtm } from "@/lib/utm";
import { validApplication } from "./fixture";

describe("scoring", () => {
  const r = parseApplication(validApplication);
  const answers = r.ok ? r.answers : {};

  it("uses weights that total 100", () => expect(criteria.reduce((n, c) => n + c.weight, 0)).toBe(100));
  it("never suggests full verification marks from unverified claims", () =>
    expect(suggestScore(answers).business_verification.ratio).toBeLessThanOrEqual(0.5));
  it("leaves judgement calls to people", () => expect(suggestScore(answers).growth_potential.ratio).toBeNull());
  it("ignores budget, turnover and interest in paid services", () =>
    expect(suggestScore({ ...answers, marketingBudget: "above_1_lakh", turnover: "above_5_crore", futureServices: ["branding"] }))
      .toEqual(suggestScore(answers)));
});

describe("CSV", () => {
  it.each(["=1+1", "+1", "-1", "@SUM(A1)", "\tx"])("defuses formula %j", (v) => expect(csvCell(v)).toBe(`"'${v}"`));
  it("escapes quotes and keeps line breaks inside the cell", () => expect(toCsv([['a "b"', "c\nd"]])).toBe('\uFEFF"a ""b""","c\nd"\r\n'));
});

describe("admin filters", () => {
  it("strips PostgREST syntax from the search text", () =>
    expect(readFilters({ q: 'x"),status.eq.(new*%', status: "nope" })).toMatchObject({ q: "xstatus.eq.new", status: "" }));
});

describe("Zoho mapping", () => {
  const lead = {
    reference: "4KM-27-ABCDEFG", fullName: "Asha Rani Rao", email: "a@b.in", mobile: "9876543210", businessName: "B", designation: "Founder",
    industry: "retail", city: "C", state: "S", description: "D", eligibility: "eligible", status: "new", utm: { utm_source: "google" },
  };
  it("sets the campaign source and keeps unmapped values in the description", () => {
    const rec = toZohoRecord(lead, {});
    expect(rec).toMatchObject({ Last_Name: "Rao", First_Name: "Asha Rani", Lead_Source: "Free Website Program 2027", Mobile: "+919876543210" });
    expect(rec.Description).toContain("4KM-27-ABCDEFG");
    expect(rec.Description).toContain("utm_source: google");
  });
  it("uses custom fields when mapped", () => {
    const rec = toZohoRecord(lead, { reference: "App_Ref" }) as Record<string, unknown>;
    expect(rec.App_Ref).toBe("4KM-27-ABCDEFG");
    expect(rec.Description).not.toContain("4KM-27-ABCDEFG");
  });
});

it("keeps only known campaign parameters", () =>
  expect(cleanUtm({ utm_source: "x".repeat(500), email: "a@b.in", utm_medium: 5 })).toEqual({ utm_source: "x".repeat(300) }));
it("validates the reference cookie", () => {
  expect(isReference("4KM-27-0AB9XYZ")).toBe(true);
  expect(isReference("<b>4KM-27-0AB9XYZ</b>")).toBe(false);
});
