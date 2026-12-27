import type { MetadataRoute } from "next";
import { getSite, isVerifiedOffice } from "@/lib/content";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSite();
  return {
    rules: isVerifiedOffice(site)
      ? [{ userAgent: "*", allow: "/", disallow: ["/keystatic", "/api/keystatic", "/request", "/*?demo=1"] }]
      : [{ userAgent: "*", disallow: "/" }],
  };
}
