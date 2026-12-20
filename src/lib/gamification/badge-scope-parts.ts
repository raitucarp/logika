/** The scope of one kind of chapter or section requirement; badge-scope.ts combines them per rule. */
import { difference, every, maxBy, sumBy, take, uniq } from "lodash-es";
import type { SectionNode } from "@/data/catalog";
import {
  CHAPTER_OF_SECTION,
  NODE_BY_ID,
  PUBLISHED_SECTIONS,
  PUBLISHED_SECTION_BY_OPEN_LOGIC_ID,
  membersOfEntry,
  requiredAncestors,
} from "@/lib/curriculum/graph";
import { MASTERED_LEVEL, TRACED_LEVEL, UNDERSTOOD_LEVEL, type MasteryLevel } from "@/lib/curriculum/mastery-level";
import { maxStars } from "./points";

export interface BadgeScope {
  /** Topics the badge needs that are published now, out of all it needs. */
  readonly published: number;
  readonly total: number;
  /** Whether every chapter and topic it needs has at least something published. */
  readonly attainable: boolean;
  /** Rough count of topic-format completions it takes. */
  readonly effort: number;
}

/** Topic-format completions a level asks of one topic: any one, one per group, or all seventeen. */
export const LEVEL_UNITS: Readonly<Record<MasteryLevel, number>> = { 0: 0, 1: 1, 2: 4, 3: 17 };
export const UNDERSTOOD_UNITS = LEVEL_UNITS[UNDERSTOOD_LEVEL];
export const MASTERED_UNITS = LEVEL_UNITS[MASTERED_LEVEL];

/** Each section on the required road to a chapter weighs half a unit: deep results are rarer than early ones. */
const ROAD_WEIGHT = 0.5;
const NO_SECTIONS: readonly SectionNode[] = [];

export const EMPTY_SCOPE: BadgeScope = { published: 0, total: 0, attainable: true, effort: 0 };

export const effortOnly = (effort: number): BadgeScope => ({ ...EMPTY_SCOPE, effort });

export const combineScopes = (scopes: readonly BadgeScope[]): BadgeScope => {
  const published = sumBy(scopes, "published");
  const total = sumBy(scopes, "total");
  const attainable = every(scopes, "attainable");
  const effort = sumBy(scopes, "effort");
  return { published, total, attainable, effort };
};

const sectionCountOf = (chapterId: string) => NODE_BY_ID[chapterId].sections.length;
const publishedCountOf = (chapterId: string) => PUBLISHED_SECTIONS[chapterId].length;
const isKnownChapter = (chapterId: string) => Boolean(NODE_BY_ID[chapterId]);
const firstMemberOf = (entry: string) => take(membersOfEntry(entry), 1);

const createAncestor = (chapterId: string) => requiredAncestors(chapterId);

const roadEffort = (chapters: readonly string[]) => {
  const ancestors = uniq(chapters.flatMap(createAncestor));
  const road = difference(ancestors, chapters);
  const roadSections = sumBy(road, sectionCountOf);
  return Math.round(ROAD_WEIGHT * roadSections);
};

/** One entry of a chapter list: its best-published member stands for the choice. */
const entryScope = (entry: string, level: MasteryLevel): BadgeScope => {
  const knownMembers = membersOfEntry(entry).filter(isKnownChapter);
  const bestMember = maxBy(knownMembers, publishedCountOf) ?? knownMembers[0];
  const published = bestMember ? publishedCountOf(bestMember) : 0;
  const total = bestMember ? sectionCountOf(bestMember) : 0;
  const attainable = published > 0;
  const sectionsAsked = Math.max(published, total);
  const isTraceOnly = level === TRACED_LEVEL;
  const effort = isTraceOnly ? LEVEL_UNITS[TRACED_LEVEL] : LEVEL_UNITS[level] * sectionsAsked;
  return { published, total, attainable, effort };
};

export const chaptersScope = (entries: readonly string[], level: MasteryLevel): BadgeScope => {
  const createEntryScope = (entry: string) => entryScope(entry, level);
  const entryScopes = entries.map(createEntryScope);
  const entriesScope = combineScopes(entryScopes);
  const { effort: entriesEffort } = entriesScope;
  const roadChapters = entries.flatMap(firstMemberOf);
  const effort = entriesEffort + roadEffort(roadChapters);
  return { ...entriesScope, effort };
};

const isPublishedSection = (sectionId: string) => PUBLISHED_SECTION_BY_OPEN_LOGIC_ID[sectionId];
const createSectionChapter = (sectionId: string) => CHAPTER_OF_SECTION[sectionId];

export const sectionsScope = (sections: readonly string[], level: MasteryLevel): BadgeScope => {
  const published = sections.filter(isPublishedSection).length;
  const total = sections.length;
  const attainable = published === total;
  const sectionChapters = uniq(sections.map(createSectionChapter));
  const effort = LEVEL_UNITS[level] * total + roadEffort(sectionChapters);
  return { published, total, attainable, effort };
};

/** All stars of a chapter: as many units as stars its published games hold. */
export const chapterStarsScope = (chapterId: string): BadgeScope => {
  const publishedSections = PUBLISHED_SECTIONS[chapterId] ?? NO_SECTIONS;
  const published = publishedSections.length;
  const total = NODE_BY_ID[chapterId]?.sections.length ?? 0;
  const readMaxStars = ({ id }: SectionNode) => maxStars(id);
  const stars = sumBy(publishedSections, readMaxStars);
  const attainable = stars > 0;
  const effort = stars;
  return { published, total, attainable, effort };
};
