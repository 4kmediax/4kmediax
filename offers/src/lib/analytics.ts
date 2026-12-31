import { cleanUtm } from "./utm";

type Params = Record<string, string | number | boolean>;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const META_EVENTS: Record<string, string> = { application_submitted: "Lead", application_started: "InitiateCheckout" };

/** Never pass field values here: step names and outcomes only. */
export function track(event: string, params: Params = {}) {
  window.gtag?.("event", event, { ...params, transport_type: "beacon" });
  if (META_EVENTS[event]) window.fbq?.("track", META_EVENTS[event]);
}

const KEY = "offers.utm";

/** Keeps the first campaign touch of this visit. */
export function captureUtm() {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const q = Object.fromEntries(new URLSearchParams(location.search));
    const external = document.referrer && new URL(document.referrer).host !== location.host;
    const utm = cleanUtm({ ...q, referrer: external ? document.referrer : "", landing_path: location.pathname });
    sessionStorage.setItem(KEY, JSON.stringify(utm));
  } catch {
    // Storage can be blocked; attribution is optional.
  }
}

export function readUtm(): Record<string, string> {
  try {
    return cleanUtm(JSON.parse(sessionStorage.getItem(KEY) ?? "{}"));
  } catch {
    return {};
  }
}
