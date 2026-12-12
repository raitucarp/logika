import type { MetadataRoute } from "next";
import { flatMap } from "lodash-es";
import { FORMAT_SEQUENCE, getLiveSections, getSectionUrl, OPENLOGIC_PARTS } from "@/data/catalog";
import siteCopy from "@/data/copy/site.json";

export const dynamic = "force-static";

const BASE = siteCopy.baseUrl;

type Entry = MetadataRoute.Sitemap[number];
type Frequency = Entry["changeFrequency"];

const STATIC_PAGES: [path: string, changeFrequency: Frequency, priority: number][] = [
  ["/", "weekly", 1.0],
  ["/peta/", "weekly", 0.9],
  ["/jelajah/", "weekly", 0.9],
  ["/profil/", "monthly", 0.6],
  ["/tentang/", "monthly", 0.7],
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entry = (path: string, changeFrequency: Frequency, priority: number): Entry => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  return [
    ...STATIC_PAGES.map(([path, freq, priority]) => entry(path, freq, priority)),
    ...OPENLOGIC_PARTS.filter((p) => p.status === "live").map((part) => entry(`/${part.slug}/`, "weekly", 0.85)),
    ...flatMap(getLiveSections(), (sec) => [
      entry(`${getSectionUrl(sec)}/`, "weekly", 0.85),
      ...FORMAT_SEQUENCE.map((fmt) => entry(`${getSectionUrl(sec, fmt.slug)}/`, "monthly", 0.8)),
    ]),
  ];
}
