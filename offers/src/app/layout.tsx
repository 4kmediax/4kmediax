import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { siteUrl } from "@/config/campaign";
import { seo } from "@/config/content";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: seo.title, template: "%s | 4KMEDIA" },
  description: seo.description,
  authors: [{ name: "4KMEDIA LLP" }],
  creator: "4KMEDIA LLP",
  publisher: "4KMEDIA LLP",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#11181f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={geist.variable}>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
