import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Labelled, Select, control } from "@/components/admin/ui";
import { CRM_LABELS, STATUSES, formatDate, statusLabel } from "@/lib/admin/labels";
import { applyFilters, readFilters } from "@/lib/admin/query";
import { requireAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Applications" };
const PAGE = 25;

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const { supabase, can } = await requireAdmin();
  const params = await searchParams;
  const filters = readFilters(params);
  const page = Math.max(1, Number.parseInt(String(params.page ?? "1"), 10) || 1);

  const [stats, settings, list] = await Promise.all([
    supabase.rpc("admin_dashboard"),
    supabase.from("campaign_settings").select("selection_limit, applications_open").single(),
    applyFilters(
      supabase.from("applications").select(
        "id, reference, business_name, brand_name, full_name, city, state, status, eligibility, score_total, crm_status, created_at",
        { count: "exact" },
      ),
      filters,
    ).range((page - 1) * PAGE, page * PAGE - 1),
  ]);
  if (stats.error || settings.error) throw new Error(`Dashboard failed to load: ${(stats.error ?? settings.error)!.message}`);
  // PostgREST answers 416 when the page is past the end; treat that as empty.
  if (list.error && list.error.code !== "PGRST103") throw new Error(`Applications failed to load: ${list.error.message}`);

  const rows = list.data ?? [];
  const { data: dupes } = rows.length
    ? await supabase.rpc("admin_duplicates", { p_ids: rows.map((r) => r.id) })
    : { data: [] };
  const duplicated = new Set((dupes as { application_id: string }[] | null)?.map((d) => d.application_id));

  const s = stats.data as Record<string, number>;
  const metrics: [string, string | number, string?][] = [
    ["Total applications", s.total],
    ["Eligible", s.eligible],
    ["Ineligible", s.ineligible, `${s.screened_out} more stopped at step 1`],
    ["Shortlisted", s.shortlisted],
    ["Consultations scheduled", s.consultations],
    ["Selected", `${s.selected} of ${settings.data.selection_limit}`],
    ["Rejected", s.rejected],
  ];
  const query = (extra: Record<string, string>) =>
    new URLSearchParams(Object.entries({ ...filters, ...extra }).filter(([, v]) => v)).toString();
  const pages = Math.max(1, Math.ceil((list.count ?? 0) / PAGE));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
        {!settings.data.applications_open && <p className="rounded-lg border border-brand/60 px-4 py-2 text-sm">Applications are closed</p>}
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4 xl:grid-cols-7">
        {metrics.map(([label, value, hint]) => (
          <div key={label} className="bg-surface p-5 last:col-span-2 sm:last:col-span-2 xl:last:col-span-1">
            <dt className="text-sm text-soft">{label}</dt>
            <dd className="mt-1 text-3xl font-bold tabular-nums">{value}</dd>
            {hint && <dd className="mt-1 text-xs text-soft">{hint}</dd>}
          </div>
        ))}
      </dl>

      <Form action="/admin" className="mt-8 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto_auto]">
        <Labelled label="Search"><input name="q" type="search" defaultValue={filters.q} placeholder="Name, business, email, mobile, reference" className={control} /></Labelled>
        <Labelled label="Stage"><Select name="status" options={STATUSES} defaultValue={filters.status} placeholder="All stages" /></Labelled>
        <Labelled label="Eligibility"><Select name="eligibility" options={[{ value: "eligible", label: "Eligible" }, { value: "ineligible", label: "Ineligible" }]} defaultValue={filters.eligibility} placeholder="All" /></Labelled>
        <Labelled label="Sort by"><Select name="sort" options={[{ value: "oldest", label: "Oldest first" }, { value: "score", label: "Highest score" }]} defaultValue={filters.sort} placeholder="Newest first" /></Labelled>
        <button className="btn btn-brand min-h-11 px-5 py-2 text-sm">Apply filters</button>
        {can("admin") && <a href={`/admin/export?${query({})}`} download className="btn btn-ghost min-h-11 px-5 py-2 text-sm">Export CSV</a>}
      </Form>

      {rows.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-line p-8 text-soft">
          {s.total === 0 ? "No applications yet. They will appear here as soon as they are submitted." : "No applications match these filters."}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line" tabIndex={0} role="region" aria-label="Applications table">
          <table className="w-full min-w-[60rem] text-left text-sm">
            <thead className="bg-surface text-soft">
              <tr>{["Reference", "Business", "Contact", "Location", "Stage", "Score", "CRM", "Received"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3"><Link className="link inline-block py-2 tabular-nums" href={`/admin/applications/${r.id}`}>{r.reference}</Link></td>
                  <td className="px-4 py-3">
                    <span className="font-semibold">{r.brand_name || r.business_name}</span>
                    {duplicated.has(r.id) && <span className="ml-2 whitespace-nowrap rounded border border-brand/60 px-1.5 py-0.5 text-xs text-brand">Possible duplicate</span>}
                    {r.eligibility === "ineligible" && <span className="ml-2 rounded border border-danger/60 px-1.5 py-0.5 text-xs text-danger">Ineligible</span>}
                  </td>
                  <td className="px-4 py-3">{r.full_name}</td>
                  <td className="px-4 py-3">{r.city}, {r.state}</td>
                  <td className="px-4 py-3">{statusLabel(r.status)}</td>
                  <td className="px-4 py-3 tabular-nums">{r.score_total ?? <span className="text-soft">Not scored</span>}</td>
                  <td className="px-4 py-3">{CRM_LABELS[r.crm_status]}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-5 flex items-center gap-5 text-sm">
          {page > 1 && <Link className="link py-3" href={`/admin?${query({ page: String(page - 1) })}`}>Previous</Link>}
          <span className="text-soft">Page {page} of {pages}</span>
          {page < pages && <Link className="link py-3" href={`/admin?${query({ page: String(page + 1) })}`}>Next</Link>}
        </nav>
      )}
    </>
  );
}
