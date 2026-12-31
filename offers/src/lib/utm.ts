export const UTM_KEYS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "referrer", "landing_path",
] as const;

export function cleanUtm(input: unknown): Record<string, string> {
  if (!input || typeof input !== "object") return {};
  const src = input as Record<string, unknown>;
  return Object.fromEntries(
    UTM_KEYS.flatMap((k) => (typeof src[k] === "string" && src[k] ? [[k, (src[k] as string).slice(0, 300)]] : [])),
  );
}
