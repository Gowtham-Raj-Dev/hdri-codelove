import type { MetadataRoute } from "next";
import { HDRI_CATALOG, HDRI_CATEGORIES } from "@/lib/hdri/catalog";
import { LANDINGS } from "@/lib/landings";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-10");
  const core = ["", "/studio/", "/developers/", "/license/", "/privacy/", "/terms/", "/contact/"].map((p) => ({
    url: `${SITE.url}${p || "/"}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.8,
  }));

  const cats = HDRI_CATEGORIES.map((c) => ({
    url: `${SITE.url}/category/${c.slug}/`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const landings = LANDINGS.map((l) => ({
    url: `${SITE.url}/${l.slug}/`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const items = HDRI_CATALOG.map((h) => ({
    url: `${SITE.url}/hdri/${h.slug}/`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  return [...core, ...cats, ...landings, ...items];
}
