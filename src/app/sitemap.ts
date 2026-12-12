import type { MetadataRoute } from "next";
import { FORMAT_SEQUENCE, getLiveSections, getSectionUrl, OPENLOGIC_PARTS } from "@/data/catalog";
import siteCopy from "@/data/copy/site.json";

export const dynamic = "force-static";

const BASE = siteCopy.baseUrl;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE}/peta/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/jelajah/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/profil/`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/tentang/`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  for (const part of OPENLOGIC_PARTS.filter((p) => p.status === "live")) {
    entries.push({
      url: `${BASE}/${part.slug}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  for (const sec of getLiveSections()) {
    entries.push({
      url: `${BASE}${getSectionUrl(sec)}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    });
    for (const fmt of FORMAT_SEQUENCE) {
      entries.push({
        url: `${BASE}${getSectionUrl(sec, fmt.slug)}/`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
  }

  return entries;
}
