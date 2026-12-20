import type { MetadataRoute } from "next";
import { flatMap } from "lodash-es";
import { FORMAT_SEQUENCE, getLiveSections, getSectionUrl, OPENLOGIC_PARTS } from "@/data/catalog";
import siteCopy from "@/data/copy/site.json";

export const dynamic = "force-static";

const BASE = siteCopy.baseUrl;

type Entry = MetadataRoute.Sitemap[number];
type Frequency = Entry["changeFrequency"];

const STATIC_PAGES: ReadonlyArray<readonly [path: string, changeFrequency: Frequency, priority: number]> = [
  ["/", "weekly", 1.0],
  ["/peta/", "weekly", 0.9],
  ["/jelajah/", "weekly", 0.9],
  ["/kamus/", "weekly", 0.8],
  ["/profil/", "monthly", 0.6],
  ["/tentang/", "monthly", 0.7],
  ["/bantuan/", "monthly", 0.5],
  ["/privasi/", "yearly", 0.3],
  ["/ketentuan/", "yearly", 0.3],
  ["/lisensi/", "yearly", 0.3],
];

const PART_PRIORITY = 0.85;
const TOPIC_PRIORITY = 0.85;
const FORMAT_PRIORITY = 0.8;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entry = (path: string, changeFrequency: Frequency, priority: number): Entry => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  const staticEntries = STATIC_PAGES.map(([path, changeFrequency, priority]) => entry(path, changeFrequency, priority));
  const liveParts = OPENLOGIC_PARTS.filter(({ status }) => status === "live");
  const partEntries = liveParts.map(({ slug }) => entry(`/${slug}/`, "weekly", PART_PRIORITY));
  const topicEntries = flatMap(getLiveSections(), (section) => [
    entry(`${getSectionUrl(section)}/`, "weekly", TOPIC_PRIORITY),
    ...FORMAT_SEQUENCE.map(({ slug }) => entry(`${getSectionUrl(section, slug)}/`, "monthly", FORMAT_PRIORITY)),
  ]);
  return [...staticEntries, ...partEntries, ...topicEntries];
}
