import { isStatus } from "./labels";

export type Filters = { q: string; status: string; eligibility: string; sort: string };
type Params = Record<string, string | string[] | undefined>;

export function readFilters(p: Params): Filters {
  const one = (k: string) => (typeof p[k] === "string" ? (p[k] as string) : "");
  return {
    // Characters with meaning in a PostgREST filter are removed, not escaped.
    q: one("q").replace(/[^\p{L}\p{N}\s@._+-]/gu, "").trim().slice(0, 80),
    status: isStatus(one("status")) ? one("status") : "",
    eligibility: ["eligible", "ineligible"].includes(one("eligibility")) ? one("eligibility") : "",
    sort: ["score", "oldest"].includes(one("sort")) ? one("sort") : "",
  };
}

/** The parts of a Supabase query builder used here; each call returns the same builder. */
type Chain = {
  or(f: string): Chain;
  eq(c: string, v: string): Chain;
  order(c: string, o: { ascending: boolean; nullsFirst?: boolean }): Chain;
};

export function applyFilters<T>(query: T, f: Filters): T {
  let q = query as Chain;
  if (f.q) {
    const cols = ["reference", "full_name", "business_name", "brand_name", "email", "mobile", "city", "gstin", "domain"];
    q = q.or(cols.map((c) => `${c}.ilike."*${f.q}*"`).join(","));
  }
  if (f.status) q = q.eq("status", f.status);
  if (f.eligibility) q = q.eq("eligibility", f.eligibility);
  if (f.sort === "score") q = q.order("score_total", { ascending: false, nullsFirst: false });
  // The id keeps pages stable when two rows share a timestamp.
  return q.order("created_at", { ascending: f.sort === "oldest" }).order("id", { ascending: true }) as T;
}
