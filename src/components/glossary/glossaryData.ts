import { compact, findIndex, flatMap, sortBy, replace, join, find, map, filter, omit } from "lodash-es";
import { normalizeInlineLatex } from "@/components/math/latex-normalizer";
import { getSectionUrl, OPENLOGIC_PARTS, type ChapterNode, type SectionNode } from "@/data/catalog";
import { GLOSSARY_ENTRIES, type GlossaryEntry } from "@/data/glossary";
import { UPCOMING_CHAPTERS, type UpcomingChapter, type UpcomingSection } from "@/data/upcoming-chapters";
import { foldText } from "@/lib/fold-text";
import type { PartNode } from "@/data/catalog/types";

/** The topic that introduces an entry, as its card shows it. */
export interface GlossaryTopic {
  readonly title: string;
  readonly chapterTitle: string;
  /** Where the topic is read, and what it covers; both absent while the topic is not published yet. */
  readonly href?: string;
  readonly summary?: string;
}

/** A glossary entry with the topic that introduces it, ready to search and show. */
export interface GlossaryCardData {
  readonly entry: GlossaryEntry;
  readonly topic: GlossaryTopic;
  /** Lower-cased, accent-free text the search matches against. */
  readonly haystack: string;
}

/** The part of the book (its stage) a chapter belongs to. */
export interface GlossaryPart {
  readonly slug: string;
  readonly order: number;
  readonly title: string;
}

/** The entries one chapter introduces. */
export interface GlossaryGroup {
  readonly slug: string;
  readonly title: string;
  /** Counted from one across the whole glossary, in catalogue order. */
  readonly number: number;
  readonly part: GlossaryPart;
  readonly cards: readonly GlossaryCardData[];
}

type UnnumberedGroup = Omit<GlossaryGroup, "number">;

interface SluggedTopic extends GlossaryTopic {
  readonly slug: string;
}

/** A chapter as the glossary reads it, published or still being written. */
interface GlossaryChapter {
  readonly slug: string;
  readonly title: string;
  readonly part: GlossaryPart;
  readonly topics: readonly SluggedTopic[];
}

const INLINE_MATH = /\$([^$]+)\$/g;
const readableMath = (_: string, tex: string) => normalizeInlineLatex(tex);

/** The meaning as plain text, its formulas written with ordinary characters. */
export const plainMeaning = ({ meaning }: GlossaryEntry) => replace(meaning, INLINE_MATH, readableMath);

const symbolWords = (entry: GlossaryEntry) =>
  entry.kind === "simbol" ? [normalizeInlineLatex(entry.tex), entry.reading] : [];

const cardOf = (entry: GlossaryEntry, topic: GlossaryTopic): GlossaryCardData => {
  const { name, english } = entry;
  const meaning = plainMeaning(entry);
  const searchableText = join([name, english, meaning, topic.title, ...symbolWords(entry)], " ");
  const haystack = foldText(searchableText);
  return { entry, topic, haystack };
};

const groupOf = ({ slug, title, part, topics }: GlossaryChapter): UnnumberedGroup | undefined => {
  const createUnsortedCard = (entry: GlossaryEntry) => {
    const sluggedTopic = find(topics, { slug: entry.topic });
    return sluggedTopic ? [cardOf(entry, omit(sluggedTopic, "slug"))] : [];
  };
  const unsortedCards = flatMap(GLOSSARY_ENTRIES, createUnsortedCard);
  if (unsortedCards.length === 0) return undefined;
  const topicOrderOf = ({ entry }: GlossaryCardData) => findIndex(topics, { slug: entry.topic });
  const cards = sortBy(unsortedCards, topicOrderOf);
  return { slug, title, part, cards };
};

const publishedChapterOf = (
  { slug, title: chapterTitle, sections }: ChapterNode,
  part: GlossaryPart
): GlossaryChapter => {
  const topicOf = (section: SectionNode): SluggedTopic => {
    const { slug: topicSlug, title, summary } = section;
    const href = getSectionUrl(section);
    return { slug: topicSlug, title, chapterTitle, href, summary };
  };
  const topics = map(sections, topicOf);
  return { slug, title: chapterTitle, part, topics };
};

const upcomingChapterOf = (
  { slug, title: chapterTitle, sections }: UpcomingChapter,
  part: GlossaryPart
): GlossaryChapter => {
  const topicOf = ({ slug: topicSlug, title }: UpcomingSection): SluggedTopic => ({
    slug: topicSlug,
    title,
    chapterTitle,
  });
  const topics = map(sections, topicOf);
  return { slug, title: chapterTitle, part, topics };
};

/** A part's published chapters, then the ones still being written, in catalogue order. */
const chaptersOfPart = ({ slug: partSlug, order, title, chapters }: PartNode): GlossaryChapter[] => {
  const part: GlossaryPart = { slug: partSlug, order, title };
  const isOfPart = (chapter: UpcomingChapter) => chapter.partSlug === partSlug;
  const upcomingChapters = filter(UPCOMING_CHAPTERS, isOfPart);
  const publishedOfPart = (chapter: ChapterNode) => publishedChapterOf(chapter, part);
  const upcomingOfPart = (chapter: UpcomingChapter) => upcomingChapterOf(chapter, part);
  return [...map(chapters, publishedOfPart), ...map(upcomingChapters, upcomingOfPart)];
};

const numberGroup = (group: UnnumberedGroup, index: number): GlossaryGroup => {
  const number = index + 1;
  return { ...group, number };
};

/** The whole glossary, chapter by chapter in catalogue order. */
export const buildGlossaryGroups = (): GlossaryGroup[] =>
  map(compact(map(flatMap(OPENLOGIC_PARTS, chaptersOfPart), groupOf)), numberGroup);
