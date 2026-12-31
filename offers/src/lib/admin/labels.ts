export const STATUSES = [
  { value: "new", label: "New Application" },
  { value: "under_review", label: "Under Review" },
  { value: "verification_pending", label: "Verification Pending" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "consultation_scheduled", label: "Consultation Scheduled" },
  { value: "selected", label: "Selected" },
  { value: "not_selected", label: "Not Selected" },
  { value: "project_onboarding", label: "Project Onboarding" },
  { value: "completed", label: "Completed" },
] as const;

export type Status = (typeof STATUSES)[number]["value"];
export const isStatus = (v: unknown): v is Status => STATUSES.some((s) => s.value === v);
export const statusLabel = (v: string) => STATUSES.find((s) => s.value === v)?.label ?? v;
/** These stages hold one of the limited places; only the admin role can move them. */
export const HOLDS_PLACE = ["selected", "project_onboarding", "completed"];

export const CHECKS = [
  { value: "gst", label: "GST registration" },
  { value: "udyam", label: "Udyam registration" },
  { value: "registration", label: "Business registration" },
  { value: "alternative_proof", label: "Alternative business proof" },
  { value: "domain", label: "Domain ownership" },
  { value: "identity_authority", label: "Applicant's authority" },
  { value: "other", label: "Other" },
];
export const OUTCOMES = [
  { value: "verified", label: "Verified" },
  { value: "failed", label: "Failed" },
  { value: "needs_more_information", label: "Needs more information" },
];
export const MODES = [
  { value: "phone", label: "Phone" },
  { value: "video", label: "Video call" },
  { value: "in_person", label: "In person" },
];
export const CRM_LABELS: Record<string, string> = {
  not_configured: "Not connected", pending: "Pending", synced: "Synced", failed: "Failed",
};
export const labelOf = (list: { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label ?? v;

export const formatDate = (iso: string, withTime = true) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", dateStyle: "medium", ...(withTime && { timeStyle: "short" as const }),
  }).format(new Date(iso));
