export type CrmLead = {
  reference: string;
  fullName: string;
  email: string;
  mobile: string;
  businessName: string;
  designation: string;
  website?: string;
  industry: string;
  city: string;
  state: string;
  description: string;
  eligibility: string;
  status: string;
  utm: Record<string, string>;
};

export type CrmResult = { ok: true; recordId: string } | { ok: false; error: string };

/** Implement this to connect another CRM, then return it from getCrm(). */
export interface CrmAdapter {
  name: string;
  /** Creates the lead, or updates the existing one with the same email. */
  upsertLead(lead: CrmLead): Promise<CrmResult>;
}
