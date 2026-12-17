/**
 * What a badge rule asks of the curriculum: how much effort it takes (which sets its rarity) and how much
 * of the content it needs is published yet (a badge over unpublished chapters waits instead of teasing).
 */
import { difference, maxBy, min, sumBy, uniq } from "lodash-es";
import { match } from "ts-pattern";
import {
  CHAPTER_OF_SECTION,
  NODE_BY_ID,
  PUBLISHED_SECTIONS,
  PUBLISHED_SECTION_BY_OL_ID,
  membersOfEntry,
  requiredAncestors,
} from "@/lib/curriculum/graph";
import type { MasteryLevel } from "@/lib/curriculum/mastery";
import { allCoreChapters, coreChaptersOf, pathEntries, type BadgeRule } from "./badge-rules";
import { maxStars } from "./points";

/** Topic-format completions a level asks of one topic: any one, one per group, or all seventeen. */
const LEVEL_UNITS: Record<MasteryLevel, number> = { 0: 0, 1: 1, 2: 4, 3: 17 };

export interface BadgeScope {
  /** Topics the badge needs that are published now, out of all it needs. */
  published: number;
  total: number;
  /** Whether every chapter and topic it needs has at least something published. */
  attainable: boolean;
  /** Rough count of topic-format completions it takes. */
  effort: number;
}

/** Each section on the required road to a chapter weighs half a unit: deep results are rarer than early ones. */
const ROAD_WEIGHT = 0.5;

const roadEffort = (chapters: string[]) => {
  const road = difference(uniq(chapters.flatMap((id) => requiredAncestors(id))), chapters);
  return Math.round(ROAD_WEIGHT * sumBy(road, (id) => NODE_BY_ID[id].sections.length));
};

const EMPTY: BadgeScope = { published: 0, total: 0, attainable: true, effort: 0 };

const combine = (scopes: BadgeScope[]): BadgeScope => ({
  published: sumBy(scopes, "published"),
  total: sumBy(scopes, "total"),
  attainable: scopes.every((s) => s.attainable),
  effort: sumBy(scopes, "effort"),
});

/** One entry of a chapter list: its best-published member stands for the choice. */
const entryScope = (entry: string, level: MasteryLevel): BadgeScope => {
  const members = membersOfEntry(entry).filter((id) => NODE_BY_ID[id]);
  const best = maxBy(members, (id) => PUBLISHED_SECTIONS[id].length) ?? members[0];
  const published = best ? PUBLISHED_SECTIONS[best].length : 0;
  const total = best ? NODE_BY_ID[best].sections.length : 0;
  const units = level === 1 ? LEVEL_UNITS[1] : LEVEL_UNITS[level] * Math.max(published, total);
  return { published, total, attainable: published > 0, effort: units };
};

const chaptersScope = (entries: string[], level: MasteryLevel) => {
  const scope = combine(entries.map((e) => entryScope(e, level)));
  return { ...scope, effort: scope.effort + roadEffort(entries.flatMap((e) => membersOfEntry(e).slice(0, 1))) };
};

const sectionsScope = (sections: string[], level: MasteryLevel): BadgeScope => {
  const published = sections.filter((s) => PUBLISHED_SECTION_BY_OL_ID[s]).length;
  return {
    published,
    total: sections.length,
    attainable: published === sections.length,
    effort: LEVEL_UNITS[level] * sections.length + roadEffort(uniq(sections.map((s) => CHAPTER_OF_SECTION[s]))),
  };
};

/** A perfect game is about thirty stars of play. */
const PERFECT_GAME_EFFORT = 30;

/** All stars of a chapter: as many units as stars its published games hold. */
const chapterStarsScope = (chapterId: string): BadgeScope => {
  const published = PUBLISHED_SECTIONS[chapterId]?.length ?? 0;
  const total = NODE_BY_ID[chapterId]?.sections.length ?? 0;
  const stars = sumBy(PUBLISHED_SECTIONS[chapterId] ?? [], (s) => maxStars(s.id));
  return { published, total, attainable: stars > 0, effort: stars };
};

const effortOnly = (effort: number): BadgeScope => ({ ...EMPTY, effort });

export function ruleScope(rule: BadgeRule): BadgeScope {
  return match(rule)
    .with({ type: "completedCount" }, (r) => effortOnly(r.min))
    .with({ type: "totalXp" }, (r) => effortOnly(Math.round(r.min / 60)))
    .with({ type: "challengesSolved" }, (r) => effortOnly(r.min * 4))
    .with({ type: "streak" }, (r) => effortOnly(r.min * 4))
    .with({ type: "gameStars" }, (r) => effortOnly(r.min))
    .with({ type: "gamesPerfect" }, (r) => effortOnly(r.min * PERFECT_GAME_EFFORT))
    .with({ type: "chaptersPerfect" }, (r) => combine(r.chapters.map(chapterStarsScope)))
    .with({ type: "secret" }, () => EMPTY)
    .with({ type: "shortcut" }, () => effortOnly(LEVEL_UNITS[2] * 5))
    .with({ type: "sectionFormats" }, (r) => effortOnly(r.min))
    .with({ type: "sectionComplete" }, () => effortOnly(LEVEL_UNITS[3]))
    .with({ type: "formatsAll" }, (r) => effortOnly(r.formats.length))
    .with({ type: "sectionsLevel" }, (r) => sectionsScope(r.sections, r.level))
    .with({ type: "chaptersLevel" }, (r) => chaptersScope(r.chapters, r.level))
    .with({ type: "partLevel" }, (r) => chaptersScope(coreChaptersOf(r.part), r.level))
    .with({ type: "allPartsLevel" }, (r) => chaptersScope(allCoreChapters(), r.level))
    .with({ type: "pathLevel" }, (r) => chaptersScope(pathEntries(r.path), r.level))
    .with({ type: "allOf" }, (r) => combine(r.rules.map(ruleScope)))
    .with({ type: "anyOf" }, (r) => {
      const scopes = r.rules.map(ruleScope);
      const reachable = scopes.filter((s) => s.attainable);
      return {
        ...(maxBy(reachable, "published") ?? scopes[0] ?? EMPTY),
        attainable: reachable.length > 0,
        effort: min(scopes.map((s) => s.effort)) ?? 0,
      };
    })
    .otherwise(() => EMPTY);
}

