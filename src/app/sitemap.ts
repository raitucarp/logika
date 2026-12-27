import type { MetadataRoute } from "next";
import { flatMap, map, filter } from "lodash-es";
import { glossaryEntryPathOf } from "@/components/glossary/glossary-addresses";
import { getChapterUrl, getLiveSections, getSectionFormats, getSectionUrl, OPENLOGIC_PARTS } from "@/data/catalog";
import { GLOSSARY_ENTRIES, type GlossaryEntry } from "@/data/glossary";
import siteCopy from "@/data/copy/site.json";
import type { ChapterNode, FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";

type CreateStaticEntryInput = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never" | undefined;

export const dynamic = "force-static";

const BASE = siteCopy.baseUrl;

type Entry = MetadataRoute.Sitemap[number];
type Frequency = Entry["changeFrequency"];

const STATIC_PAGES: ReadonlyArray<readonly [path: string, changeFrequency: Frequency, priority: number]> = [
  ["/", "weekly", 1.0],
  ["/peta/", "weekly", 0.9],
  ["/jelajah/", "weekly", 0.9],
  ["/kamus/", "weekly", 0.8],
  ["/ulang-ingat/", "monthly", 0.6],
  ["/profil/", "monthly", 0.6],
  ["/tentang/", "monthly", 0.7],
  ["/bantuan/", "monthly", 0.5],
  ["/privasi/", "yearly", 0.3],
  ["/ketentuan/", "yearly", 0.3],
  ["/lisensi/", "yearly", 0.3],
  ["/catatan-rilis/", "weekly", 0.5],
];

const PART_PRIORITY = 0.85;
const CHAPTER_PRIORITY = 0.88;
const TOPIC_PRIORITY = 0.85;
const FORMAT_PRIORITY = 0.8;
const GLOSSARY_ENTRY_PRIORITY = 0.6;

const isLive = ({ status }: PartNode) => status === "live";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entry = (path: string, changeFrequency: Frequency, priority: number): Entry => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });
  const createStaticEntry = ([path, changeFrequency, priority]: readonly [
    path: string,
    changeFrequency: CreateStaticEntryInput,
    priority: number,
  ]) => entry(path, changeFrequency, priority);

  const staticEntries = map(STATIC_PAGES, createStaticEntry);
  const liveParts = filter(OPENLOGIC_PARTS, isLive);
  const createPartEntry = ({ slug }: PartNode) => entry(`/${slug}/`, "weekly", PART_PRIORITY);
  const partEntries = map(liveParts, createPartEntry);
  const isLiveChapter = ({ status }: ChapterNode) => status === "live";
  const createChapterEntry = (chapter: ChapterNode) => entry(`${getChapterUrl(chapter)}/`, "weekly", CHAPTER_PRIORITY);
  const listChapterEntries = ({ chapters }: PartNode) => map(filter(chapters, isLiveChapter), createChapterEntry);
  const chapterEntries = flatMap(liveParts, listChapterEntries);
  const createTopicEntry = (section: SectionNode) => {
    const createFormatEntry = ({ slug }: FormatDefinition) =>
      entry(`${getSectionUrl(section, slug)}/`, "monthly", FORMAT_PRIORITY);
    return [
      entry(`${getSectionUrl(section)}/`, "weekly", TOPIC_PRIORITY),
      ...map(getSectionFormats(section), createFormatEntry),
    ];
  };
  const topicEntries = flatMap(getLiveSections(), createTopicEntry);
  const createGlossaryEntry = ({ id }: GlossaryEntry) =>
    entry(glossaryEntryPathOf(id), "monthly", GLOSSARY_ENTRY_PRIORITY);
  const glossaryEntries = map(GLOSSARY_ENTRIES, createGlossaryEntry);
  return [...staticEntries, ...partEntries, ...chapterEntries, ...topicEntries, ...glossaryEntries];
}
