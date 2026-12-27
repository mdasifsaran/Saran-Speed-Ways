import { siteUrl } from "@/lib/site-url";
import type { MetadataRoute } from "next";
import { services, publicPages } from "@/lib/content";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    "",
    "services",
    "contact",
    "quote",
    "faq",
    "blog",
    ...Object.keys(publicPages),
    ...services.map((s) => "services/" + s[0]),
  ].map((p) => ({
    url: base + "/" + p,
    changeFrequency: "weekly",
    priority: p === "" ? 1 : 0.7,
  }));
}
