import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { adminCsp } from "@/lib/security-headers";
import { env } from "@/lib/server/env";
import { sessionCookieOptions } from "@/lib/server/supabase";

/**
 * Admin only: sets a nonce CSP, refreshes the session cookie and redirects
 * signed-out visitors. This is a convenience check. The real authorisation is
 * requireAdmin() on every page and action, plus row level security.
 */
export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = adminCsp(nonce, process.env.NODE_ENV === "development");

  const build = () => {
    const headers = new Headers(request.headers);
    headers.set("x-nonce", nonce);
    headers.set("Content-Security-Policy", csp);
    return NextResponse.next({ request: { headers } });
  };
  let response = build();

  let signedIn = false;
  if (env.supabaseUrl && env.supabaseAnonKey) {
    const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
      cookieOptions: sessionCookieOptions,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = build();
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    const { data } = await supabase.auth.getClaims();
    signedIn = Boolean(data?.claims);
  }

  if (!signedIn && !request.nextUrl.pathname.startsWith("/admin/login")) {
    response = NextResponse.redirect(new URL("/admin/login", request.url));
  }
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
