import { steps } from "@/lib/application/fields";
import { stepSchemas } from "@/lib/application/schema";
import { databaseConfigured } from "@/lib/server/env";
import { clientIp, isSameOrigin, readJson, withinRateLimit } from "@/lib/server/guard";
import { serviceClient } from "@/lib/server/supabase";

const contact = stepSchemas[steps.findIndex((s) => s.fields.some((f) => f.name === "email"))];

/** Tells a returning applicant early. Submission enforces the rule again, more strictly. */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return Response.json({ error: "forbidden" }, { status: 403 });
  if (!databaseConfigured) return Response.json({ error: "not_configured" }, { status: 503 });
  const parsed = contact.safeParse(await readJson(req, 4_000));
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
  try {
    if (!(await withinRateLimit("check", clientIp(req.headers), 10, 3600))) {
      return Response.json({ error: "rate_limited" }, { status: 429 });
    }
    const { data, error } = await serviceClient().rpc("has_applied", {
      p_email: parsed.data.email,
      p_mobile: parsed.data.mobile,
    });
    if (error) throw new Error(error.message);
    return Response.json({ applied: data === true });
  } catch (e) {
    console.error("Repeat application check failed", e);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
