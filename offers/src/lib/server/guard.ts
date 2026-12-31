import "server-only";
import { createHmac } from "node:crypto";
import { env } from "./env";
import { serviceClient } from "./supabase";

/** On Vercel `x-real-ip` is set by the platform and cannot be spoofed by the client. */
export const clientIp = (h: Headers) =>
  h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

export const hash = (value: string) => createHmac("sha256", env.hashSecret!).update(value).digest("hex").slice(0, 32);

/** CSRF protection for JSON endpoints: same-origin browser requests only. */
export function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host || !req.headers.get("content-type")?.startsWith("application/json")) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function withinRateLimit(bucket: string, id: string, limit: number, windowSeconds: number) {
  const { data, error } = await serviceClient().rpc("hit_rate_limit", {
    p_key: `${bucket}:${hash(id)}`,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw new Error(`rate limit check failed: ${error.message}`);
  return data === true;
}

/** Reads a JSON object without buffering more than `maxBytes`. */
export async function readJson(req: Request, maxBytes: number): Promise<Record<string, unknown> | null> {
  if (!req.body) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of req.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > maxBytes) return null;
    chunks.push(chunk);
  }
  try {
    const v = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    return v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

export async function captchaPassed(token: unknown, ip: string) {
  if (!env.turnstileSecret) return true;
  if (typeof token !== "string" || !token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: env.turnstileSecret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}
