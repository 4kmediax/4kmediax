import type { NextConfig } from "next";
import { publicCsp, securityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // This app lives inside the main website's repository but is deployed on its own.
  turbopack: { root: import.meta.dirname },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // /admin gets a stricter, per-request nonce policy from src/proxy.ts.
      {
        source: "/((?!admin).*)",
        headers: [{ key: "Content-Security-Policy", value: publicCsp(process.env.NODE_ENV === "development") }],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
