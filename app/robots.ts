import type { MetadataRoute } from "next";

// Search engines may crawl the whole public site except the API.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: "https://napstandard.org/sitemap.xml",
  };
}
