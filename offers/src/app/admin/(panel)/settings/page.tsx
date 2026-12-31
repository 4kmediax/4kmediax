import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/ActionForm";
import { Labelled, Panel, control } from "@/components/admin/ui";
import { formatDate } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/admin/session";
import { criteria } from "@/lib/application/scoring";
import { getCrm } from "@/lib/crm";
import { emailConfigured } from "@/lib/server/email";
import { env } from "@/lib/server/env";
import { updateSettings } from "../../actions";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { supabase, can } = await requireAdmin();
  if (!can("admin")) return <p>Settings need the admin role.</p>;
  const { data: s, error } = await supabase.from("campaign_settings").select("*").single();
  if (error) throw new Error(`Settings failed to load: ${error.message}`);

  const services: [string, boolean][] = [
    [`CRM (${getCrm()?.name ?? "none"})`, Boolean(getCrm())],
    ["Confirmation emails", emailConfigured],
    ["CAPTCHA", Boolean(env.turnstileSecret)],
    ["Google Analytics", Boolean(env.gaId)],
  ];
  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      <Panel title="Campaign">
        <ActionForm key={s.updated_at} action={updateSettings} submit="Save settings" className="space-y-5">
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" name="open" defaultChecked={s.applications_open} className="size-5 accent-brand" /> Accept new applications
          </label>
          <Labelled label="Number of businesses that can be selected">
            <input name="limit" type="number" min={0} max={999} required defaultValue={s.selection_limit} className={control} />
          </Labelled>
          <p className="text-sm text-soft">The public site promises five. If you change this, update the website text too.</p>
          <fieldset>
            <legend className="font-medium">Score weights, adding up to 100</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {criteria.map((c) => (
                <Labelled key={c.key} label={c.label}>
                  <input name={c.key} type="number" min={0} max={100} required defaultValue={s.score_weights[c.key]} className={control} />
                </Labelled>
              ))}
            </div>
            <p className="mt-3 text-sm text-soft">Scores already saved keep the points they were given.</p>
          </fieldset>
        </ActionForm>
        <p className="mt-3 text-sm text-soft">Last changed {formatDate(s.updated_at)}</p>
      </Panel>
      <Panel title="Connected services">
        <ul className="divide-y divide-line">
          {services.map(([name, on]) => <li key={name} className="flex justify-between py-2.5"><span>{name}</span><span className={on ? "text-brand" : "text-soft"}>{on ? "Configured" : "Not configured"}</span></li>)}
        </ul>
      </Panel>
    </div>
  );
}
