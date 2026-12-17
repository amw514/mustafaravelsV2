import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/quote";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Admin, private quote links and the API stay out of search engines.
      disallow: ["/admin", "/api/", "/quote/", "/*/quote/"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
