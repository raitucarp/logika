import { compact, findIndex, flatMap, sortBy, replace, join, find, map } from "lodash-es";
import { normalizeInlineLatex } from "@/components/math/latex-normalizer";
import { getSectionUrl, OPENLOGIC_PARTS, type ChapterNode, type SectionNode } from "@/data/catalog";
import { GLOSSARY_ENTRIES, type GlossaryEntry } from "@/data/glossary";
import { foldText } from "@/lib/fold-text";
import type { PartNode } from "@/data/catalog/types";

/** A glossary entry with the topic that introduces it, ready to search and show. */
export interface GlossaryCardData {
  readonly entry: GlossaryEntry;
  readonly topicTitle: string;
  readonly topicHref: string;
  /** Lower-cased, accent-free text the search matches against. */
  readonly haystack: string;
}

/** The entries one chapter introduces. */
export interface GlossaryGroup {
  readonly slug: string;
  readonly title: string;
  readonly cards: readonly GlossaryCardData[];
}

const INLINE_MATH = /\$([^$]+)\$/g;
const readableMath = (_: string, tex: string) => normalizeInlineLatex(tex);

/** The meaning as plain text, its formulas written with ordinary characters. */
export const plainMeaning = ({ meaning }: GlossaryEntry) => replace(meaning, INLINE_MATH, readableMath);

const symbolWords = (entry: GlossaryEntry) =>
  entry.kind === "simbol" ? [normalizeInlineLatex(entry.tex), entry.reading] : [];

const cardOf = (entry: GlossaryEntry, section: SectionNode): GlossaryCardData => {
  const { name, english } = entry;
  const { title: topicTitle } = section;
  const topicHref = getSectionUrl(section);
  const meaning = plainMeaning(entry);
  const searchableText = join([name, english, meaning, topicTitle, ...symbolWords(entry)], " ");
  const haystack = foldText(searchableText);
  return { entry, topicTitle, topicHref, haystack };
};

const groupOf = ({ slug, title, sections }: ChapterNode): GlossaryGroup | undefined => {
  const introducingTopicOf = ({ topic }: GlossaryEntry) => {
    const isTopicSlugOfTopic = ({ slug: topicSlug }: SectionNode) => topicSlug === topic;
    return find(sections, isTopicSlugOfTopic);
  };
  const createUnsortedCard = (entry: GlossaryEntry) => {
    const section = introducingTopicOf(entry);
    return section ? [cardOf(entry, section)] : [];
  };
  const unsortedCards = flatMap(GLOSSARY_ENTRIES, createUnsortedCard);
  if (unsortedCards.length === 0) return undefined;
  const topicOrderOf = ({ entry }: GlossaryCardData) => findIndex(sections, { slug: entry.topic });
  const cards = sortBy(unsortedCards, topicOrderOf);
  return { slug, title, cards };
};

const createBuildGlossaryGroup = ({ chapters }: PartNode) => map(chapters, groupOf);

/** The whole glossary, chapter by chapter in catalogue order. */
export const buildGlossaryGroups = (): GlossaryGroup[] => compact(flatMap(OPENLOGIC_PARTS, createBuildGlossaryGroup));
