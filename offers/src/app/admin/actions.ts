"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { criteria } from "@/lib/application/scoring";
import { getCrm, leadFrom, syncLead } from "@/lib/crm";
import { isStatus } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/admin/session";
import { adminConfigured, databaseConfigured } from "@/lib/server/env";
import { trackConsultationBooked } from "@/lib/server/ga";
import { clientIp, withinRateLimit } from "@/lib/server/guard";
import { sessionClient } from "@/lib/server/supabase";

export type ActionState = { ok?: string; error?: string };

const ERRORS: Record<string, string> = {
  not_authorized: "Your role does not allow this.",
  selection_limit_reached: "All selection places are taken. An admin can change the limit in Settings.",
  application_ineligible: "This application is marked ineligible. Change that before selecting it.",
  change_status_first: "This business holds a selection place. Change its stage first.",
  reason_required: "Add a reason.",
  consultation_in_past: "Choose a time in the future.",
  invalid_score: "Each score must be between 0 and its maximum.",
  weights_must_total_100: "The weights must add up to 100.",
  invalid_weights: "Every weight must be 0 or more.",
  application_not_found: "This application no longer exists.",
};

const text = (d: FormData, k: string) => String(d.get(k) ?? "").trim();

async function call(fn: string, args: Record<string, unknown>, ok: string): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc(fn, args);
  if (error) {
    const key = Object.keys(ERRORS).find((k) => error.message.includes(k));
    if (!key) console.error(`${fn} failed`, error.message);
    return { error: key ? ERRORS[key] : "That did not save. Check the values and try again." };
  }
  revalidatePath("/admin", "layout");
  return { ok };
}

async function pushToCrm(id: string) {
  const { supabase } = await requireAdmin();
  const { data: a } = await supabase
    .from("applications").select("reference, eligibility, status, utm, answers").eq("id", id).single();
  if (a) await syncLead(id, leadFrom(a.answers, a));
}

export async function login(_: ActionState, d: FormData): Promise<ActionState> {
  if (!adminConfigured || !databaseConfigured) return { error: "Sign-in is not configured on this deployment." };
  const invalid = { error: "That email and password do not match an active administrator." };
  try {
    const ip = clientIp(await headers());
    if (!(await withinRateLimit("login", ip, 10, 900))) return { error: "Too many attempts. Try again in 15 minutes." };
  } catch (e) {
    console.error(e);
    return { error: "Sign-in is unavailable right now. Try again shortly." };
  }
  const supabase = await sessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: text(d, "email"), password: String(d.get("password") ?? "") });
  if (error || !data.user) return invalid;
  const { data: row } = await supabase.from("admin_users").select("active").eq("user_id", data.user.id).maybeSingle();
  if (!row?.active) {
    await supabase.auth.signOut();
    return invalid;
  }
  redirect("/admin");
}

export async function logout() {
  if (adminConfigured) await (await sessionClient()).auth.signOut();
  redirect("/admin/login");
}

export async function setStatus(_: ActionState, d: FormData): Promise<ActionState> {
  const id = text(d, "id");
  const status = text(d, "status");
  if (!isStatus(status)) return { error: "Choose a stage." };
  const r = await call("admin_set_status", { p_id: id, p_status: status, p_reason: text(d, "reason").slice(0, 1000) }, "Stage updated.");
  if (r.ok && getCrm()) after(() => pushToCrm(id));
  return r;
}

export async function setEligibility(_: ActionState, d: FormData): Promise<ActionState> {
  const id = text(d, "id");
  const r = await call("admin_set_eligibility", { p_id: id, p_state: text(d, "eligibility"), p_reason: text(d, "reason").slice(0, 1000) }, "Eligibility updated.");
  if (r.ok && getCrm()) after(() => pushToCrm(id));
  return r;
}

export async function addNote(_: ActionState, d: FormData): Promise<ActionState> {
  const body = text(d, "body");
  if (!body || body.length > 4000) return { error: "Write a note of up to 4,000 characters." };
  return call("admin_add_note", { p_id: text(d, "id"), p_body: body }, "Note added.");
}

export async function recordVerification(_: ActionState, d: FormData): Promise<ActionState> {
  return call("admin_record_verification", {
    p_id: text(d, "id"), p_check: text(d, "check"), p_outcome: text(d, "outcome"), p_details: text(d, "details").slice(0, 2000),
  }, "Verification recorded.");
}

export async function scheduleConsultation(_: ActionState, d: FormData): Promise<ActionState> {
  const when = text(d, "when");
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(when)) return { error: "Choose a date and time." };
  const id = text(d, "id");
  const r = await call("admin_schedule_consultation", {
    p_id: id, p_when: `${when}:00+05:30`, p_mode: text(d, "mode"), p_details: text(d, "details").slice(0, 1000),
  }, "Consultation scheduled. Remember to tell the applicant.");
  if (r.ok) after(() => Promise.allSettled([trackConsultationBooked(id), getCrm() ? pushToCrm(id) : null]));
  return r;
}

export async function saveScore(_: ActionState, d: FormData): Promise<ActionState> {
  const score = Object.fromEntries(criteria.map((c) => [c.key, /^\d{1,3}$/.test(text(d, c.key)) ? Number(text(d, c.key)) : null]));
  if (Object.values(score).includes(null)) return { error: "Score every criterion before saving." };
  return call("admin_save_score", { p_id: text(d, "id"), p_score: score }, "Score saved.");
}

export async function retryCrm(_: ActionState, d: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin.can("reviewer")) return { error: ERRORS.not_authorized };
  if (!getCrm()) return { error: "No CRM is connected." };
  await pushToCrm(text(d, "id"));
  revalidatePath("/admin", "layout");
  return { ok: "Sync attempted. The result is shown above." };
}

export async function deleteApplication(_: ActionState, d: FormData): Promise<ActionState> {
  if (text(d, "confirm") !== text(d, "reference")) return { error: "Type the reference number exactly to confirm." };
  const r = await call("admin_delete_application", { p_id: text(d, "id"), p_reason: text(d, "reason").slice(0, 1000) }, "Deleted.");
  if (r.error) return r;
  redirect("/admin");
}

export async function updateSettings(_: ActionState, d: FormData): Promise<ActionState> {
  const limit = text(d, "limit");
  if (!/^\d{1,3}$/.test(limit)) return { error: "Enter the number of places as a whole number." };
  return call("admin_update_settings", {
    p_limit: Number(limit),
    p_open: d.get("open") === "on",
    p_weights: Object.fromEntries(criteria.map((c) => [c.key, Number.parseInt(text(d, c.key), 10) || 0])),
  }, "Settings saved.");
}
