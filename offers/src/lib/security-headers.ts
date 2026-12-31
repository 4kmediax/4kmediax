export const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

const base = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

/**
 * Public pages are statically rendered, so they cannot carry a per-request
 * nonce; inline scripts are allowed but remote origins are limited to the
 * analytics and CAPTCHA providers this app can load.
 */
export const publicCsp = (dev: boolean) =>
  [
    ...base,
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://connect.facebook.net https://challenges.cloudflare.com`,
    "img-src 'self' data: https://www.facebook.com https://*.google-analytics.com https://*.googletagmanager.com",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.facebook.com https://connect.facebook.net",
    "frame-src https://challenges.cloudflare.com",
  ].join("; ");

/** Admin pages show applicant-supplied content and load nothing external. */
export const adminCsp = (nonce: string, dev: boolean) =>
  [
    ...base,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "img-src 'self' data:",
    "connect-src 'self'",
  ].join("; ");
