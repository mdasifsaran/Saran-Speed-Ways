import { siteUrl } from "@/lib/site-url";
import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/portal",
        "/customer",
        "/admin",
        "/employee",
        "/api",
        "/login",
        "/register",
        "/reset-password",
      ],
    },
    sitemap: siteUrl() + "/sitemap.xml",
  };
}
