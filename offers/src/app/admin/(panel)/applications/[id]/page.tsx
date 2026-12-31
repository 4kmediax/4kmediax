import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/ActionForm";
import { Labelled, Panel, Select, control } from "@/components/admin/ui";
import { CHECKS, CRM_LABELS, HOLDS_PLACE, MODES, OUTCOMES, STATUSES, formatDate, labelOf, statusLabel } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/admin/session";
import { displayValue, steps, type Values } from "@/lib/application/fields";
import { criteria, type Suggestion } from "@/lib/application/scoring";
import {
  addNote, deleteApplication, recordVerification, retryCrm, saveScore, scheduleConsultation, setEligibility, setStatus,
} from "../../../actions";

export const metadata: Metadata = { title: "Application" };

const CONSENTS: Record<string, string> = {
  confirmAccurate: "Information is accurate", confirmAuthorized: "Authorised representative",
  confirmNoGuarantee: "No guarantee of selection", confirmDomain: "Domain is their responsibility",
  confirmScope: "Offer scope", confirmTerms: "Terms and Privacy Policy",
  consentMarketing: "Promotional contact", consentPortfolio: "Portfolio use",
};

export default async function ApplicationPage({ params }: PageProps<"/admin/applications/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, can } = await requireAdmin();

  const by = (table: string, cols: string, order = "created_at") =>
    supabase.from(table).select(cols).eq("application_id", id).order(order, { ascending: false });
  const [app, settings, notes, checks, calls, consents, audit, dupes] = await Promise.all([
    supabase.from("applications").select("*").eq("id", id).maybeSingle(),
    supabase.from("campaign_settings").select("score_weights").single(),
    by("application_notes", "id, body, created_at, admin_users(full_name)"),
    by("verification_records", "id, check_type, outcome, details, created_at, admin_users(full_name)"),
    by("consultations", "id, scheduled_for, mode, details, admin_users(full_name)", "scheduled_for"),
    by("consent_records", "id, consent, granted, policy_version, recorded_at", "id"),
    by("audit_log", "id, actor_name, action, details, created_at"),
    supabase.rpc("admin_duplicates", { p_ids: [id] }),
  ]);
  const failed = [app, settings, notes, checks, calls, consents, audit, dupes].find((r) => r.error);
  if (failed?.error) throw new Error(`Application failed to load: ${failed.error.message}`);
  if (!app.data) notFound();

  const a = app.data;
  const answers = a.answers as Values;
  const weights = settings.data!.score_weights as Record<string, number>;
  const suggested = a.score_suggested as Partial<Suggestion>;
  type Row = Record<string, string> & { admin_users?: { full_name: string } | null };
  const list = (r: { data: unknown }) => (r.data ?? []) as Row[];
  const who = (r: Row) => r.admin_users?.full_name ?? "Former admin";
  const hidden = <input type="hidden" name="id" value={id} />;
  const reviewer = can("reviewer");
  const locked = HOLDS_PLACE.includes(a.status) && !can("admin");
  const options = can("admin") ? STATUSES : STATUSES.filter((s) => !HOLDS_PLACE.includes(s.value));

  return (
    <>
      <Link href="/admin" className="link inline-block py-2 text-sm">All applications</Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{a.brand_name || a.business_name}</h1>
          <p className="mt-1 text-soft">{a.reference} · Received {formatDate(a.created_at)}</p>
        </div>
        <p className="flex gap-2">
          <span className="rounded-lg bg-brand px-3 py-1.5 font-semibold text-ink">{statusLabel(a.status)}</span>
          {a.eligibility === "ineligible" && <span className="rounded-lg border border-danger px-3 py-1.5 text-danger">Ineligible</span>}
        </p>
      </div>

      {(dupes.data as { duplicate_id: string; reference: string; business_name: string; matched: string[] }[]).length > 0 && (
        <div role="note" className="mt-6 rounded-xl border border-brand/60 p-4">
          <p className="font-semibold">Possible duplicate applications</p>
          <ul className="mt-1">
            {(dupes.data as { duplicate_id: string; reference: string; business_name: string; matched: string[] }[]).map((d) => (
              <li key={d.duplicate_id}>
                <Link className="link inline-block py-1" href={`/admin/applications/${d.duplicate_id}`}>{d.reference}</Link>{" "}
                {d.business_name}: same {d.matched.join(", ")}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-5">
          {steps.map((s) => {
            const rows = s.fields.map((f) => ({ f, v: displayValue(f, answers) })).filter((r) => r.v !== null);
            return (
              <Panel key={s.id} title={s.title}>
                {rows.length === 0 ? <p className="text-soft">Nothing added.</p> : (
                  <dl className="divide-y divide-line">
                    {rows.map(({ f, v }) => (
                      <div key={f.name} className="grid gap-1 py-2.5 sm:grid-cols-[2fr_3fr] sm:gap-6">
                        <dt className="text-soft">{f.label}</dt>
                        <dd className="whitespace-pre-line wrap-anywhere">
                          {f.type === "url" && /^https?:\/\//.test(v!)
                            ? <a className="link" href={v!} target="_blank" rel="noopener noreferrer nofollow">{v}</a> : v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </Panel>
            );
          })}
          <Panel title="Consent record">
            <ul className="divide-y divide-line text-sm">
              {list(consents).map((c) => (
                <li key={c.id} className="flex justify-between gap-4 py-2">
                  <span>{CONSENTS[c.consent] ?? c.consent}</span>
                  <span className="text-soft">{c.granted ? "Yes" : "No"} · {c.policy_version} · {formatDate(c.recorded_at)}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Campaign source">
            {Object.keys(a.utm).length === 0 ? <p className="text-soft">Direct visit, or not captured.</p> : (
              <dl className="text-sm">{Object.entries(a.utm as Record<string, string>).map(([k, v]) => (
                <div key={k} className="flex gap-4 py-1"><dt className="w-32 shrink-0 text-soft">{k}</dt><dd className="wrap-anywhere">{v}</dd></div>
              ))}</dl>
            )}
          </Panel>
        </div>

        <div className="space-y-5">
          {reviewer && (
            <Panel title="Decision">
              {locked ? <p className="text-soft">Only an admin can move a business that holds a selection place.</p> : (
                <ActionForm key={a.status} action={setStatus} submit="Update stage">
                  {hidden}
                  <Labelled label="Stage"><Select name="status" options={options} defaultValue={a.status} /></Labelled>
                  <Labelled label="Reason (kept in the audit log)"><input name="reason" maxLength={1000} className={control} /></Labelled>
                </ActionForm>
              )}
              {!can("admin") && !locked && <p className="mt-2 text-sm text-soft">Selecting a business needs the admin role.</p>}
              <hr className="my-5 border-line" />
              <ActionForm key={a.eligibility} action={setEligibility} submit="Update eligibility">
                {hidden}
                <Labelled label="Eligibility"><Select name="eligibility" defaultValue={a.eligibility} options={[{ value: "eligible", label: "Eligible" }, { value: "ineligible", label: "Ineligible" }]} /></Labelled>
                <Labelled label="Reason"><input name="reason" defaultValue={a.eligibility_reason ?? ""} maxLength={1000} className={control} /></Labelled>
              </ActionForm>
            </Panel>
          )}

          <Panel title={a.score_total === null ? "Score" : `Score: ${a.score_total} of 100`}>
            <p className="mb-4 text-sm text-soft">Suggestions come from what the applicant told us. Your judgement decides.</p>
            <ActionFormOrView enabled={reviewer} id={id}>
              {criteria.map((c) => {
                const s = suggested[c.key];
                const max = weights[c.key];
                const points = s?.ratio == null ? null : Math.round(s.ratio * max);
                return (
                  <div key={c.key} className="grid grid-cols-[1fr_5.5rem] items-start gap-3 border-t border-line py-3">
                    <label htmlFor={c.key}>
                      {c.label}
                      <span className="mt-0.5 block text-sm text-soft">{points !== null && `Suggested ${points}. `}{s?.why}</span>
                    </label>
                    <span className="flex items-center gap-2">
                      <input id={c.key} name={c.key} type="number" min={0} max={max} required disabled={!reviewer} defaultValue={a.score?.[c.key] ?? ""} className={`${control} px-2`} />
                      <span className="text-sm text-soft">/{max}</span>
                    </span>
                  </div>
                );
              })}
            </ActionFormOrView>
          </Panel>

          <Panel title="Verification">
            <ul className="space-y-3 text-sm">
              {list(checks).map((v) => (
                <li key={v.id}>
                  <strong>{labelOf(CHECKS, v.check_type)}: {labelOf(OUTCOMES, v.outcome)}</strong>
                  {v.details && <p className="whitespace-pre-line">{v.details}</p>}
                  <p className="text-soft">{who(v)}, {formatDate(v.created_at)}</p>
                </li>
              ))}
            </ul>
            {!checks.data!.length && <p className="text-sm text-soft">Nothing recorded yet.</p>}
            {reviewer && (
              <ActionForm action={recordVerification} submit="Record outcome" className="mt-5 space-y-3">
                {hidden}
                <Labelled label="Check"><Select name="check" options={CHECKS} defaultValue="gst" /></Labelled>
                <Labelled label="Outcome"><Select name="outcome" options={OUTCOMES} defaultValue="verified" /></Labelled>
                <Labelled label="Details (how it was checked)"><textarea name="details" rows={2} maxLength={2000} className={control} /></Labelled>
              </ActionForm>
            )}
          </Panel>

          <Panel title="Consultation">
            <ul className="space-y-3 text-sm">
              {list(calls).map((c) => (
                <li key={c.id}>
                  <strong>{formatDate(c.scheduled_for)} IST, {labelOf(MODES, c.mode).toLowerCase()}</strong>
                  {c.details && <p>{c.details}</p>}
                  <p className="text-soft">Scheduled by {who(c)}</p>
                </li>
              ))}
            </ul>
            {!calls.data!.length && <p className="text-sm text-soft">None scheduled.</p>}
            {reviewer && (
              <ActionForm action={scheduleConsultation} submit="Schedule" className="mt-5 space-y-3">
                {hidden}
                <Labelled label="Date and time (IST)"><input name="when" type="datetime-local" required className={control} /></Labelled>
                <Labelled label="How"><Select name="mode" options={MODES} defaultValue="phone" /></Labelled>
                <Labelled label="Details, such as a meeting link"><input name="details" maxLength={1000} className={control} /></Labelled>
              </ActionForm>
            )}
          </Panel>

          <Panel title="Internal notes">
            <ul className="space-y-4 text-sm">
              {list(notes).map((n) => (
                <li key={n.id}><p className="whitespace-pre-line wrap-anywhere">{n.body}</p><p className="text-soft">{who(n)}, {formatDate(n.created_at)}</p></li>
              ))}
            </ul>
            {reviewer && (
              <ActionForm action={addNote} submit="Add note" className="mt-5 space-y-3">
                {hidden}
                <Labelled label="New note"><textarea name="body" rows={3} required maxLength={4000} className={control} /></Labelled>
              </ActionForm>
            )}
          </Panel>

          <Panel title="CRM">
            <p>{CRM_LABELS[a.crm_status]}{a.crm_synced_at && `, last synced ${formatDate(a.crm_synced_at)}`}</p>
            {a.crm_record_id && <p className="text-sm text-soft">Record {a.crm_record_id}</p>}
            {a.crm_error && <p className="mt-1 text-sm text-danger">{a.crm_error}</p>}
            {reviewer && <ActionForm action={retryCrm} submit="Sync now" className="mt-4 space-y-2">{hidden}</ActionForm>}
          </Panel>

          <Panel title="History">
            <ul className="space-y-2.5 text-sm">
              {(audit.data as unknown as { id: number; actor_name: string; action: string; details: Record<string, unknown>; created_at: string }[]).map((e) => (
                <li key={e.id}>
                  {e.action.replaceAll("_", " ")}
                  {e.action === "status_changed" && `: ${statusLabel(String(e.details.from))} to ${statusLabel(String(e.details.to))}`}
                  {e.details.reason ? ` (${String(e.details.reason)})` : ""}
                  <span className="block text-soft">{e.actor_name}, {formatDate(e.created_at)}</span>
                </li>
              ))}
            </ul>
          </Panel>

          {can("admin") && (
            <details className="rounded-2xl border border-line p-5">
              <summary className="min-h-11 py-2 font-semibold">Delete this application</summary>
              <p className="my-3 text-sm text-soft">For privacy requests. This permanently removes the application, notes and records. The audit log keeps the reference and your reason.</p>
              <ActionForm action={deleteApplication} submit="Delete permanently" danger>
                {hidden}
                <input type="hidden" name="reference" value={a.reference} />
                <Labelled label="Reason"><input name="reason" required maxLength={1000} className={control} /></Labelled>
                <Labelled label={`Type ${a.reference} to confirm`}><input name="confirm" required autoComplete="off" className={control} /></Labelled>
              </ActionForm>
            </details>
          )}
        </div>
      </div>
    </>
  );
}

function ActionFormOrView({ enabled, id, children }: { enabled: boolean; id: string; children: React.ReactNode }) {
  if (!enabled) return <div>{children}</div>;
  return (
    <ActionForm action={saveScore} submit="Save score">
      <input type="hidden" name="id" value={id} />
      {children}
    </ActionForm>
  );
}
