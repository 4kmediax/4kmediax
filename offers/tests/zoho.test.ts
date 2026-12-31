import { afterEach, expect, it, vi } from "vitest";
import { ZohoCrm } from "@/lib/crm/zoho";

const lead = {
  reference: "4KM-27-ABCDEFG", fullName: "Rao", email: "a@b.in", mobile: "9876543210", businessName: "B", designation: "Founder",
  industry: "retail", city: "C", state: "S", description: "D", eligibility: "eligible", status: "new", utm: {},
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
afterEach(() => vi.unstubAllGlobals());

it("reports sign-in failure, then upserts by email, reuses the token and surfaces field errors", async () => {
  const crm = new ZohoCrm({ clientId: "i", clientSecret: "s", refreshToken: "r", dc: "in", fieldMap: {} });
  const calls = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
  vi.stubGlobal("fetch", calls);

  calls.mockResolvedValueOnce(json({ error: "invalid_code" }));
  expect(await crm.upsertLead(lead)).toEqual({ ok: false, error: "Zoho sign-in failed: invalid_code" });

  calls.mockResolvedValueOnce(json({ access_token: "t", expires_in: 3600 }));
  calls.mockResolvedValueOnce(json({ data: [{ status: "success", message: "record added", details: { id: "42" } }] }));
  expect(await crm.upsertLead(lead)).toEqual({ ok: true, recordId: "42" });
  const [url, init] = calls.mock.lastCall!;
  expect(url).toBe("https://www.zohoapis.in/crm/v8/Leads/upsert");
  expect(JSON.parse(init.body as string).duplicate_check_fields).toEqual(["Email"]);

  calls.mockResolvedValueOnce(json({ data: [{ status: "error", message: "invalid data", details: { api_name: "Mobile" } }] }, 202));
  expect(await crm.upsertLead(lead)).toEqual({ ok: false, error: "invalid data (Mobile)" });
  expect(calls).toHaveBeenCalledTimes(4);
});
