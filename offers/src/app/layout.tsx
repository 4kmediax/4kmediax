import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, Space_Grotesk } from "next/font/google";
import { siteUrl } from "@/config/campaign";
import { seo } from "@/config/content";
import "./globals.css";

const body = Inter({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const display = Space_Grotesk({ variable: "--font-display-face", subsets: ["latin"], display: "swap" });
const serif = Instrument_Serif({ variable: "--font-serif-face", subsets: ["latin"], weight: "400", style: "italic", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: seo.title, template: "%s | 4KMEDIA" },
  description: seo.description,
  authors: [{ name: "4KMEDIA LLP" }],
  creator: "4KMEDIA LLP",
  publisher: "4KMEDIA LLP",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#10161e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${body.variable} ${display.variable} ${serif.variable}`}>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
