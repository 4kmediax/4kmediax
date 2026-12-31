import type { CrmAdapter, CrmLead, CrmResult } from "./types.ts";

export const CAMPAIGN_SOURCE = "Free Website Program 2027";

export type ZohoConfig = {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  /** Data centre suffix: "in" for zoho.in, "com" for zoho.com, and so on. */
  dc: string;
  /** Maps our keys to custom field API names in the Leads module. */
  fieldMap: Partial<Record<"reference" | "eligibility" | "status" | keyof CrmLead["utm"], string>>;
};

let cached: { token: string; expires: number } | null = null;

export function toZohoRecord(lead: CrmLead, fieldMap: ZohoConfig["fieldMap"]) {
  const parts = lead.fullName.trim().split(/\s+/);
  const last = parts.pop()!;
  const custom: Record<string, string> = {
    reference: lead.reference, eligibility: lead.eligibility, status: lead.status, ...lead.utm,
  };
  const mapped: Record<string, string> = {};
  const unmapped: string[] = [];
  for (const [key, value] of Object.entries(custom)) {
    if (!value) continue;
    if (fieldMap[key]) mapped[fieldMap[key]] = value;
    else unmapped.push(`${key}: ${value}`);
  }
  return {
    Last_Name: last.slice(0, 80),
    ...(parts.length && { First_Name: parts.join(" ").slice(0, 40) }),
    Company: lead.businessName.slice(0, 200),
    Designation: lead.designation.slice(0, 100),
    Email: lead.email,
    Mobile: `+91${lead.mobile}`,
    ...(lead.website && { Website: lead.website }),
    City: lead.city,
    State: lead.state,
    Lead_Source: CAMPAIGN_SOURCE,
    // Values without a mapped custom field are kept here rather than dropped.
    Description: [...unmapped, `industry: ${lead.industry}`, "", lead.description].join("\n").slice(0, 32000),
    ...mapped,
  };
}

export class ZohoCrm implements CrmAdapter {
  name = "Zoho CRM";
  private c: ZohoConfig;
  constructor(config: ZohoConfig) {
    this.c = config;
  }

  private async token(): Promise<string> {
    if (cached && cached.expires > Date.now()) return cached.token;
    const res = await fetch(`https://accounts.zoho.${this.c.dc}/oauth/v2/token`, {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "refresh_token",
        client_id: this.c.clientId,
        client_secret: this.c.clientSecret,
        refresh_token: this.c.refreshToken,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await res.json()) as { access_token?: string; expires_in?: number; error?: string };
    if (!body.access_token) throw new Error(`Zoho sign-in failed: ${body.error ?? res.status}`);
    cached = { token: body.access_token, expires: Date.now() + ((body.expires_in ?? 3600) - 120) * 1000 };
    return cached.token;
  }

  async upsertLead(lead: CrmLead): Promise<CrmResult> {
    try {
      const res = await fetch(`https://www.zohoapis.${this.c.dc}/crm/v8/Leads/upsert`, {
        method: "POST",
        headers: { Authorization: `Zoho-oauthtoken ${await this.token()}`, "Content-Type": "application/json" },
        body: JSON.stringify({ data: [toZohoRecord(lead, this.c.fieldMap)], duplicate_check_fields: ["Email"] }),
        signal: AbortSignal.timeout(15_000),
      });
      if (res.status === 401) cached = null;
      const body = (await res.json().catch(() => ({}))) as {
        message?: string;
        data?: { status: string; message: string; details?: { id?: string; api_name?: string } }[];
      };
      const row = body.data?.[0];
      if (row?.status === "success" && row.details?.id) return { ok: true, recordId: row.details.id };
      const field = row?.details?.api_name ? ` (${row.details.api_name})` : "";
      return { ok: false, error: `${row?.message ?? body.message ?? `HTTP ${res.status}`}${field}` };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : "Zoho request failed" };
    }
  }
}
