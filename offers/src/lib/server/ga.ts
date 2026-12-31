import "server-only";
import { env } from "./env";

/**
 * Admin pages load no third-party scripts, so this event is sent from the
 * server through the GA4 Measurement Protocol. The client id is the random
 * application id; no applicant details are included.
 */
export async function trackConsultationBooked(applicationId: string) {
  if (!env.gaId || !env.gaApiSecret) return;
  const q = new URLSearchParams({ measurement_id: env.gaId, api_secret: env.gaApiSecret });
  await fetch(`https://www.google-analytics.com/mp/collect?${q}`, {
    method: "POST",
    body: JSON.stringify({ client_id: applicationId, events: [{ name: "consultation_booked", params: {} }] }),
    signal: AbortSignal.timeout(5000),
  }).catch((e) => console.error("GA event failed", e));
}
