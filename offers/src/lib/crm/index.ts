import "server-only";
import type { Values } from "@/lib/application/fields";
import { serviceClient } from "@/lib/server/supabase";
import type { CrmAdapter, CrmLead } from "./types";
import { ZohoCrm, type ZohoConfig } from "./zoho";

/** Returns null when no CRM is configured; the admin area then says so. */
export function getCrm(): CrmAdapter | null {
  const { ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN, ZOHO_DC, ZOHO_FIELD_MAP } = process.env;
  if (!ZOHO_CLIENT_ID || !ZOHO_CLIENT_SECRET || !ZOHO_REFRESH_TOKEN) return null;
  let fieldMap: ZohoConfig["fieldMap"] = {};
  try {
    if (ZOHO_FIELD_MAP) fieldMap = JSON.parse(ZOHO_FIELD_MAP);
  } catch {
    console.error("ZOHO_FIELD_MAP is not valid JSON; custom fields will go into Description.");
  }
  return new ZohoCrm({
    clientId: ZOHO_CLIENT_ID,
    clientSecret: ZOHO_CLIENT_SECRET,
    refreshToken: ZOHO_REFRESH_TOKEN,
    dc: ZOHO_DC || "in",
    fieldMap,
  });
}

export const leadFrom = (
  a: Values,
  meta: { reference: string; eligibility: string; status: string; utm: Record<string, string> },
): CrmLead => ({
  ...meta,
  fullName: String(a.fullName),
  email: String(a.email),
  mobile: String(a.mobile),
  businessName: String(a.brandName || a.registeredName),
  designation: String(a.designation),
  website: (a.websiteUrl as string) || undefined,
  industry: String(a.industry),
  city: String(a.city),
  state: String(a.state),
  description: String(a.description),
});

/** Pushes one lead and records the outcome against the application. */
export async function syncLead(applicationId: string, lead: CrmLead) {
  const crm = getCrm();
  if (!crm) return;
  const r = await crm.upsertLead(lead);
  if (!r.ok) console.error(`CRM sync failed for ${lead.reference}: ${r.error}`);
  const { error } = await serviceClient().rpc("set_crm_result", {
    p_id: applicationId,
    p_status: r.ok ? "synced" : "failed",
    p_record_id: r.ok ? r.recordId : null,
    p_error: r.ok ? null : r.error,
  });
  if (error) console.error("Could not record CRM result", error.message);
}
