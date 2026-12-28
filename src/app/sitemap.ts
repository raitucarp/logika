import type { MetadataRoute } from "next";
import { filter, flatMap, map } from "lodash-es";
import { glossaryEntryPathOf } from "@/components/glossary/glossary-addresses";
import { getChapterUrl, getLiveSections, getSectionFormats, getSectionUrl, OPENLOGIC_PARTS } from "@/data/catalog";
import { GLOSSARY_ENTRIES, type GlossaryEntry } from "@/data/glossary";
import { RELEASES, releasePathOf, type Release } from "@/data/release-notes";
import siteCopy from "@/data/copy/site.json";
import type { ChapterNode, FormatDefinition, PartNode, SectionNode } from "@/data/catalog/types";

export const dynamic = "force-static";

type Entry = MetadataRoute.Sitemap[number];
type Frequency = Entry["changeFrequency"];
type StaticPage = readonly [path: string, changeFrequency: Frequency, priority: number];

const BASE = siteCopy.baseUrl;

/** /profil/ is left out: it only shows progress kept in the reader's own browser, so a crawler finds nothing there. */
const STATIC_PAGES: readonly StaticPage[] = [
  ["/", "weekly", 1.0],
  ["/peta/", "weekly", 0.9],
  ["/jelajah/", "weekly", 0.9],
  ["/kamus/", "weekly", 0.8],
  ["/ulang-ingat/", "monthly", 0.6],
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
const RELEASE_PRIORITY = 0.4;

/**
 * No lastModified: stamping every entry with the build time told crawlers that all pages changed on every deploy, and
 * crawlers learn to ignore a date that is always wrong. The catalog keeps no per-page dates to use instead.
 */
const entryOf = (path: string, changeFrequency: Frequency, priority: number): Entry => ({
  url: `${BASE}${path}`,
  changeFrequency,
  priority,
});

const staticEntryOf = ([path, changeFrequency, priority]: StaticPage) => entryOf(path, changeFrequency, priority);

const isLivePart = ({ status }: PartNode) => status === "live";

const isLiveChapter = ({ status }: ChapterNode) => status === "live";

const partEntryOf = ({ slug }: PartNode) => entryOf(`/${slug}/`, "weekly", PART_PRIORITY);

const chapterEntryOf = (chapter: ChapterNode) => entryOf(`${getChapterUrl(chapter)}/`, "weekly", CHAPTER_PRIORITY);

const chapterEntriesOf = ({ chapters }: PartNode) => map(filter(chapters, isLiveChapter), chapterEntryOf);

const topicEntriesOf = (section: SectionNode) => {
  const formatEntryOf = ({ slug }: FormatDefinition) =>
    entryOf(`${getSectionUrl(section, slug)}/`, "monthly", FORMAT_PRIORITY);
  const topicEntry = entryOf(`${getSectionUrl(section)}/`, "weekly", TOPIC_PRIORITY);
  return [topicEntry, ...map(getSectionFormats(section), formatEntryOf)];
};

const glossaryEntryOf = ({ id }: GlossaryEntry) => entryOf(glossaryEntryPathOf(id), "monthly", GLOSSARY_ENTRY_PRIORITY);

/** A release page tells of one day and does not change after it. */
const releaseEntryOf = ({ date }: Release) => entryOf(releasePathOf(date), "yearly", RELEASE_PRIORITY);

export default function sitemap(): MetadataRoute.Sitemap {
  const liveParts = filter(OPENLOGIC_PARTS, isLivePart);
  const staticEntries = map(STATIC_PAGES, staticEntryOf);
  const partEntries = map(liveParts, partEntryOf);
  const chapterEntries = flatMap(liveParts, chapterEntriesOf);
  const topicEntries = flatMap(getLiveSections(), topicEntriesOf);
  const glossaryEntries = map(GLOSSARY_ENTRIES, glossaryEntryOf);
  const releaseEntries = map(RELEASES, releaseEntryOf);
  return [...staticEntries, ...partEntries, ...chapterEntries, ...topicEntries, ...glossaryEntries, ...releaseEntries];
}
