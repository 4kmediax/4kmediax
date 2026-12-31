import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/campaign";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/apply", "/guidelines", "/terms", "/privacy"].map((path) => ({ url: `${siteUrl}${path}` }));
}
