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

export const FORMAT_SEQUENCE: FormatDefinition[] = formatsData as FormatDefinition[];
export const OPENLOGIC_PARTS: PartNode[] = partsData as PartNode[];
export const PATHWAY_GROUPS: PathwayGroup[] = pathwaysData as PathwayGroup[];
export const SEA_ROUTES: [string, string][] = mapRoutesData as [string, string][];

export function getLiveSections(): SectionNode[] {
  const result: SectionNode[] = [];
  for (const part of OPENLOGIC_PARTS) {
    for (const chap of part.chapters) {
      for (const sec of chap.sections) {
        if (sec.status === "live") result.push(sec);
      }
    }
  }
  return result;
}

export function getAllSectionsForDropdown(): {
  partTitle: string;
  chapterTitle: string;
  section: SectionNode;
}[] {
  const items: { partTitle: string; chapterTitle: string; section: SectionNode }[] = [];
  for (const part of OPENLOGIC_PARTS) {
    for (const chap of part.chapters) {
      for (const sec of chap.sections) {
        items.push({ partTitle: part.title, chapterTitle: chap.title, section: sec });
      }
    }
  }
  return items;
}

export function getPartBySlug(slug: string): PartNode | undefined {
  return OPENLOGIC_PARTS.find((p) => p.slug === slug);
}

export function getSectionBySlugs(
  partSlug: string,
  chapterSlug: string,
  sectionSlug: string
): { part: PartNode; chapter: ChapterNode; section: SectionNode } | undefined {
  const part = OPENLOGIC_PARTS.find((p) => p.slug === partSlug);
  if (!part) return undefined;
  const chapter = part.chapters.find((c) => c.slug === chapterSlug);
  if (!chapter) return undefined;
  const section = chapter.sections.find((s) => s.slug === sectionSlug);
  if (!section) return undefined;
  return { part, chapter, section };
}

export function getFormatBySlug(slug: string): FormatDefinition | undefined {
  return FORMAT_SEQUENCE.find((f) => f.slug === slug);
}

export function getAdjacentFormats(slug: FormatSlug): {
  prev: FormatDefinition | null;
  next: FormatDefinition | null;
} {
  const idx = FORMAT_SEQUENCE.findIndex((f) => f.slug === slug);
  return {
    prev: idx > 0 ? FORMAT_SEQUENCE[idx - 1] : null,
    next: idx >= 0 && idx < FORMAT_SEQUENCE.length - 1 ? FORMAT_SEQUENCE[idx + 1] : null,
  };
}

export function getSectionUrl(sec: SectionNode, format?: FormatSlug): string {
  const base = `/${sec.partSlug}/${sec.chapterSlug}/${sec.slug}`;
  return format ? `${base}/${format}` : base;
}
