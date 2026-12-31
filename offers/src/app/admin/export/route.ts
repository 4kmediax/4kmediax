import { toCsv } from "@/lib/admin/csv";
import { statusLabel } from "@/lib/admin/labels";
import { applyFilters, readFilters } from "@/lib/admin/query";
import { requireAdmin } from "@/lib/admin/session";
import { allFields, displayValue, type Values } from "@/lib/application/fields";

const CHUNK = 500;

export async function GET(req: Request) {
  const { supabase, can } = await requireAdmin();
  if (!can("admin")) return new Response("Exports need the admin role.", { status: 403 });
  const filters = readFilters(Object.fromEntries(new URL(req.url).searchParams));

  const cols = "reference, created_at, status, eligibility, score_total, answers, utm, crm_status";
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; ; from += CHUNK) {
    const { data, error } = await applyFilters(supabase.from("applications").select(cols), filters).range(from, from + CHUNK - 1);
    if (error) return new Response("The export could not be created. Please try again.", { status: 500 });
    rows.push(...data);
    if (data.length < CHUNK) break;
  }
  // No audit entry, no file.
  const { error } = await supabase.rpc("admin_log_export", { p_count: rows.length, p_filters: filters });
  if (error) return new Response("The export could not be recorded, so it was not created.", { status: 500 });

  const utm = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  const csv = toCsv([
    ["Reference", "Received", "Stage", "Eligibility", "Score", "CRM", ...allFields.map((f) => f.label), ...utm],
    ...rows.map((r) => [
      r.reference, r.created_at, statusLabel(String(r.status)), r.eligibility, r.score_total, r.crm_status,
      ...allFields.map((f) => displayValue(f, r.answers as Values)),
      ...utm.map((k) => (r.utm as Record<string, string>)[k]),
    ]),
  ]);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="applications-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
