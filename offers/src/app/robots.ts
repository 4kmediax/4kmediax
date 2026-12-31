import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/campaign";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/apply/submitted"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
