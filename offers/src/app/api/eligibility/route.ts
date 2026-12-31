import { eligibilityQuestions, failedEligibility } from "@/lib/application/schema";
import { databaseConfigured } from "@/lib/server/env";
import { clientIp, isSameOrigin, readJson, withinRateLimit } from "@/lib/server/guard";
import { serviceClient } from "@/lib/server/supabase";

/** Records an anonymous step 1 outcome and reports whether applications are open. */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return Response.json({ error: "forbidden" }, { status: 403 });
  const body = await readJson(req, 2_000);
  if (!body || !eligibilityQuestions.every((q) => body[q.name] === "yes" || body[q.name] === "no")) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  if (!databaseConfigured) return Response.json({ error: "not_configured" }, { status: 503 });
  try {
    if (!(await withinRateLimit("eligibility", clientIp(req.headers), 30, 3600))) {
      return Response.json({ error: "rate_limited" }, { status: 429 });
    }
    const failed = failedEligibility(body);
    const { data, error } = await serviceClient().rpc("record_eligibility_check", {
      p_eligible: failed.length === 0,
      p_failed: failed,
    });
    if (error) throw new Error(error.message);
    return Response.json({ open: data === true });
  } catch (e) {
    console.error("Eligibility check failed", e);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
