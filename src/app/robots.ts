import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        // Explicit allow for Merchant Center scheduled fetch (more specific than /api disallow).
        allow: ["/", "/api/feeds/google-merchant"],
        disallow: ["/cart", "/checkout", "/order", "/studio", "/admin", "/api"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/").replace(/\/$/, ""),
  };
}
