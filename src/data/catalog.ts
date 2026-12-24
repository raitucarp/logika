import { flatMap } from "lodash-es";
import formatsData from "./catalog/formats.json";
import partsData from "./catalog/parts.json";
import pathwaysData from "./catalog/pathways.json";
import mapRoutesData from "./catalog/map-routes.json";
import type { ChapterNode, FormatDefinition, FormatSlug, PartNode, SectionNode } from "./catalog/types";

export type { ChapterNode, FormatDefinition, FormatSlug, PartNode, SectionNode };

export interface PathwayGroup {
  key: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  slugs: FormatSlug[];
}

/*
 * JSON imports widen string unions (a format slug, a status) to plain strings, so each catalog file is given its
 * declared shape here once; the files are written by hand against these types and checked by the build's pages.
 */
export const FORMAT_SEQUENCE: FormatDefinition[] = formatsData as FormatDefinition[];
/** Parts, chapters and topics; what each is worth in points lives in `lib/gamification/points`. */
export const OPENLOGIC_PARTS: PartNode[] = partsData as PartNode[];
export const PATHWAY_GROUPS: PathwayGroup[] = pathwaysData as PathwayGroup[];
export const SEA_ROUTES: [string, string][] = mapRoutesData as [string, string][];

const sectionsOfPart = ({ chapters }: PartNode) => {
  const readSections = ({ sections }: ChapterNode) => sections;
  return flatMap(chapters, readSections);
};

export function getLiveSections(): SectionNode[] {
  const allSections = flatMap(OPENLOGIC_PARTS, sectionsOfPart);
  const isLive = ({ status }: SectionNode) => status === "live";
  return allSections.filter(isLive);
}

export interface DropdownSection {
  partTitle: string;
  chapterTitle: string;
  section: SectionNode;
}

export function getAllSectionsForDropdown(): DropdownSection[] {
  const listPartSections = ({ title: partTitle, chapters }: PartNode) => {
    const listChapterSections = ({ title: chapterTitle, sections }: ChapterNode) => {
      const createDropdownItem = (section: SectionNode) => ({ partTitle, chapterTitle, section });
      return sections.map(createDropdownItem);
    };
    return flatMap(chapters, listChapterSections);
  };
  return flatMap(OPENLOGIC_PARTS, listPartSections);
}

export function getPartBySlug(slug: string): PartNode | undefined {
  const isPartSlugOfSlug = ({ slug: partSlug }: PartNode) => partSlug === slug;
  return OPENLOGIC_PARTS.find(isPartSlugOfSlug);
}

export interface FoundSection {
  part: PartNode;
  chapter: ChapterNode;
  section: SectionNode;
}

export function getSectionBySlugs(
  partSlug: string,
  chapterSlug: string,
  sectionSlug: string
): FoundSection | undefined {
  const part = getPartBySlug(partSlug);
  if (!part) return undefined;
  const isChapterSlug = ({ slug }: ChapterNode) => slug === chapterSlug;
  const chapter = part.chapters.find(isChapterSlug);
  if (!chapter) return undefined;
  const isSectionSlug = ({ slug }: SectionNode) => slug === sectionSlug;
  const section = chapter.sections.find(isSectionSlug);
  if (!section) return undefined;
  return { part, chapter, section };
}

export function getFormatBySlug(slug: string): FormatDefinition | undefined {
  const isFormatSlugOfSlug = ({ slug: formatSlug }: FormatDefinition) => formatSlug === slug;
  return FORMAT_SEQUENCE.find(isFormatSlugOfSlug);
}

type SectionFormatSource = Pick<SectionNode, "pendingFormats">;

/** Whether this topic still shows the format as "segera hadir" instead of offering it. */
export function isFormatPending({ pendingFormats = [] }: SectionFormatSource, slug: FormatSlug): boolean {
  return pendingFormats.includes(slug);
}

/** The formats this topic offers, in reading order: every format except the ones still pending. */
export function getSectionFormats(section: SectionFormatSource): FormatDefinition[] {
  const isOffered = ({ slug }: FormatDefinition) => !isFormatPending(section, slug);
  return FORMAT_SEQUENCE.filter(isOffered);
}

export interface AdjacentFormats {
  previous: FormatDefinition | null;
  next: FormatDefinition | null;
}

/**
 * The formats before and after this one in reading order, among the formats the topic offers;
 * null past either end or for an unknown slug. Without a topic, every format counts.
 */
export function getAdjacentFormats(slug: FormatSlug, section: SectionFormatSource = {}): AdjacentFormats {
  const formats = getSectionFormats(section);
  const isFormatSlugOfSlug = ({ slug: formatSlug }: FormatDefinition) => formatSlug === slug;
  const formatIndex = formats.findIndex(isFormatSlugOfSlug);
  const isKnown = formatIndex >= 0;
  const hasPrevious = formatIndex > 0;
  const hasNext = isKnown && formatIndex < formats.length - 1;
  return {
    previous: hasPrevious ? formats[formatIndex - 1] : null,
    next: hasNext ? formats[formatIndex + 1] : null,
  };
}

export function getSectionUrl({ partSlug, chapterSlug, slug }: SectionNode, format?: FormatSlug): string {
  const sectionPath = `/${partSlug}/${chapterSlug}/${slug}`;
  return format ? `${sectionPath}/${format}` : sectionPath;
}

export interface FoundChapter {
  part: PartNode;
  chapter: ChapterNode;
  /** Counted from one, in the order of the part. */
  chapterNumber: number;
}

export function getChapterBySlugs(partSlug: string, chapterSlug: string): FoundChapter | undefined {
  const part = getPartBySlug(partSlug);
  if (!part) return undefined;
  const isChapterSlug = ({ slug }: ChapterNode) => slug === chapterSlug;
  const chapterIndex = part.chapters.findIndex(isChapterSlug);
  if (chapterIndex < 0) return undefined;
  return { part, chapter: part.chapters[chapterIndex], chapterNumber: chapterIndex + 1 };
}

export function getChapterUrl({ partSlug, slug }: ChapterNode): string {
  return `/${partSlug}/${slug}`;
}
