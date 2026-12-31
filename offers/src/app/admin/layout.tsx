import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | 4KMEDIA Offers admin" },
  description: null,
  robots: { index: false, follow: false },
};
// Every admin page depends on the session, and the nonce CSP needs per-request rendering.
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
