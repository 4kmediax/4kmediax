import { cookies } from "next/headers";
import { after } from "next/server";
import { campaign } from "@/config/campaign";
import { parseApplication } from "@/lib/application/schema";
import { suggestScore } from "@/lib/application/scoring";
import { REFERENCE_COOKIE } from "@/lib/reference";
import { getCrm, leadFrom, syncLead } from "@/lib/crm";
import { sendSubmissionEmails } from "@/lib/server/email";
import { databaseConfigured } from "@/lib/server/env";
import { captchaPassed, clientIp, hash, isSameOrigin, readJson, withinRateLimit } from "@/lib/server/guard";
import { serviceClient, sessionCookieOptions } from "@/lib/server/supabase";
import { cleanUtm } from "@/lib/utm";

export const maxDuration = 45;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fail = (error: string, status: number, extra = {}) => Response.json({ error, ...extra }, { status });

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return fail("forbidden", 403);
  if (!databaseConfigured) return fail("not_configured", 503);

  const body = await readJson(req, 40_000);
  if (!body || typeof body.idempotencyKey !== "string" || !UUID.test(body.idempotencyKey)) return fail("bad_request", 400);

  try {
    const ip = clientIp(req.headers);
    if (!(await withinRateLimit("submit", ip, 8, 3600))) return fail("rate_limited", 429);

    // Honeypot, and a form nobody could complete this quickly by hand.
    if (body.company_fax || typeof body.elapsedMs !== "number" || body.elapsedMs < 8000) return fail("spam_suspected", 400);

    const parsed = parseApplication(body.values);
    if (!parsed.ok) return fail(parsed.reason, 422, { errors: parsed.errors, step: parsed.step });
    if (!(await captchaPassed(body.captchaToken, ip))) return fail("captcha_failed", 400);

    const a = parsed.answers;
    const utm = cleanUtm(body.utm);
    const { data, error } = await serviceClient().rpc("submit_application", {
      p_idempotency_key: body.idempotencyKey,
      p_row: {
        full_name: a.fullName, email: a.email, mobile: a.mobile, business_name: a.registeredName,
        brand_name: a.brandName || null, business_type: a.businessType, industry: a.industry, city: a.city,
        state: a.state, gstin: a.gstin ?? null, domain: a.domainName ?? null, project_type: a.projectType,
      },
      p_answers: a,
      p_score_suggested: suggestScore(a),
      p_utm: utm,
      p_consents: parsed.consents,
      p_policy_version: campaign.policyVersion,
      p_ip_hash: hash(ip),
      p_crm_status: getCrm() ? "pending" : "not_configured",
    });
    if (error?.message.includes("applications_closed")) return fail("closed", 409);
    if (error?.message.includes("already_applied")) return fail("already_applied", 409);
    if (error) throw new Error(error.message);

    const { id, reference, created } = data as { id: string; reference: string; created: boolean };
    (await cookies()).set(REFERENCE_COOKIE, reference, { ...sessionCookieOptions, maxAge: 60 * 60 * 24 });

    if (created) {
      after(() =>
        Promise.allSettled([
          sendSubmissionEmails({
            id, reference, fullName: String(a.fullName), email: String(a.email), businessName: String(a.registeredName),
          }),
          syncLead(id, leadFrom(a, { reference, eligibility: "eligible", status: "new", utm })),
        ]),
      );
    }
    return Response.json({ reference });
  } catch (e) {
    console.error("Application submission failed", e);
    return fail("unavailable", 503);
  }
}
