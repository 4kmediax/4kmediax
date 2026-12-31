import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Audit log" };
const PAGE = 100;

export default async function AuditPage({ searchParams }: PageProps<"/admin/audit">) {
  const { supabase } = await requireAdmin();
  const before = Number((await searchParams).before) || null;
  let q = supabase.from("audit_log").select("id, actor_name, action, reference, details, created_at").order("id", { ascending: false }).limit(PAGE);
  if (before) q = q.lt("id", before);
  const { data, error } = await q;
  if (error) throw new Error(`Audit log failed to load: ${error.message}`);

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Audit log</h1>
      <p className="mt-2 text-soft">Every change is recorded here. Entries cannot be edited or removed from the admin area.</p>
      {data.length === 0 ? <p className="mt-8 text-soft">No entries.</p> : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line" tabIndex={0} role="region" aria-label="Audit log table">
          <table className="w-full min-w-[50rem] text-left text-sm">
            <thead className="bg-surface text-soft"><tr>{["When", "Who", "Action", "Application", "Details"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {data.map((e) => (
                <tr key={e.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(e.created_at)}</td>
                  <td className="px-4 py-3">{e.actor_name}</td>
                  <td className="px-4 py-3">{e.action.replaceAll("_", " ")}</td>
                  <td className="px-4 py-3 tabular-nums">{e.reference}</td>
                  <td className="px-4 py-3 text-soft wrap-anywhere">{Object.keys(e.details).length ? JSON.stringify(e.details) : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data.length === PAGE && <Link className="link mt-5 inline-block py-3" href={`/admin/audit?before=${data.at(-1)!.id}`}>Older entries</Link>}
    </>
  );
}
