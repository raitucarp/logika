import { flatMap } from "lodash-es";
import formatsData from "./catalog/formats.json";
import partsData from "./catalog/parts.json";
import pathwaysData from "./catalog/pathways.json";
import mapRoutesData from "./catalog/map-routes.json";
import type {
  ChapterNode,
  FormatDefinition,
  FormatSlug,
  PartNode,
  SectionNode,
} from "./catalog/types";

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

const sectionsOfPart = ({ chapters }: PartNode) => flatMap(chapters, ({ sections }) => sections);

export function getLiveSections(): SectionNode[] {
  const allSections = flatMap(OPENLOGIC_PARTS, sectionsOfPart);
  return allSections.filter(({ status }) => status === "live");
}

export interface DropdownSection {
  partTitle: string;
  chapterTitle: string;
  section: SectionNode;
}

export function getAllSectionsForDropdown(): DropdownSection[] {
  return flatMap(OPENLOGIC_PARTS, ({ title: partTitle, chapters }) =>
    flatMap(chapters, ({ title: chapterTitle, sections }) =>
      sections.map((section) => ({ partTitle, chapterTitle, section }))
    )
  );
}

export function getPartBySlug(slug: string): PartNode | undefined {
  return OPENLOGIC_PARTS.find(({ slug: partSlug }) => partSlug === slug);
}

export interface FoundSection {
  part: PartNode;
  chapter: ChapterNode;
  section: SectionNode;
}

export function getSectionBySlugs(partSlug: string, chapterSlug: string, sectionSlug: string): FoundSection | undefined {
  const part = getPartBySlug(partSlug);
  if (!part) return undefined;
  const chapter = part.chapters.find(({ slug }) => slug === chapterSlug);
  if (!chapter) return undefined;
  const section = chapter.sections.find(({ slug }) => slug === sectionSlug);
  if (!section) return undefined;
  return { part, chapter, section };
}

export function getFormatBySlug(slug: string): FormatDefinition | undefined {
  return FORMAT_SEQUENCE.find(({ slug: formatSlug }) => formatSlug === slug);
}

export interface AdjacentFormats {
  prev: FormatDefinition | null;
  next: FormatDefinition | null;
}

/** The formats before and after this one in reading order; null past either end or for an unknown slug. */
export function getAdjacentFormats(slug: FormatSlug): AdjacentFormats {
  const formatIndex = FORMAT_SEQUENCE.findIndex(({ slug: formatSlug }) => formatSlug === slug);
  const isKnown = formatIndex >= 0;
  const hasPrevious = formatIndex > 0;
  const hasNext = isKnown && formatIndex < FORMAT_SEQUENCE.length - 1;
  return {
    prev: hasPrevious ? FORMAT_SEQUENCE[formatIndex - 1] : null,
    next: hasNext ? FORMAT_SEQUENCE[formatIndex + 1] : null,
  };
}

export function getSectionUrl({ partSlug, chapterSlug, slug }: SectionNode, format?: FormatSlug): string {
  const sectionPath = `/${partSlug}/${chapterSlug}/${slug}`;
  return format ? `${sectionPath}/${format}` : sectionPath;
}
