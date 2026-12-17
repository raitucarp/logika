/**
 * What a badge rule asks of the curriculum: how much effort it takes (which sets its rarity) and how much
 * of the content it needs is published yet (a badge over unpublished chapters waits instead of teasing).
 */
import { map, maxBy, min } from "lodash-es";
import { match } from "ts-pattern";
import { allCoreChapters, coreChaptersOf, pathEntries } from "./badge-chapters";
import type { BadgeRule } from "./badge-rule-types";
import {
  EMPTY_SCOPE,
  MASTERED_UNITS,
  UNDERSTOOD_UNITS,
  chapterStarsScope,
  chaptersScope,
  combineScopes,
  effortOnly,
  sectionsScope,
  type BadgeScope,
} from "./badge-scope-parts";

export type { BadgeScope } from "./badge-scope-parts";

/** Points that stand for one unit of effort. */
const XP_PER_EFFORT_UNIT = 60;
/** Effort units one solved lab challenge or one day of a streak stands for. */
const CHALLENGE_EFFORT = 4;
const STREAK_DAY_EFFORT = 4;
/** A perfect game is about thirty stars of play. */
const PERFECT_GAME_EFFORT = 30;
/** Taking a shortcut means understanding about five chapters ahead of their prerequisites. */
const SHORTCUT_CHAPTERS = 5;

/** The most published option stands for a choice; its effort is the cheapest option's. */
const anyOfScope = (rules: readonly BadgeRule[]): BadgeScope => {
  const optionScopes = rules.map(ruleScope);
  const reachableScopes = optionScopes.filter(({ attainable }) => attainable);
  const representative = maxBy(reachableScopes, "published") ?? optionScopes[0] ?? EMPTY_SCOPE;
  const attainable = reachableScopes.length > 0;
  const effort = min(map(optionScopes, "effort")) ?? 0;
  return { ...representative, attainable, effort };
};

export function ruleScope(rule: BadgeRule): BadgeScope {
  return match(rule)
    .with({ type: "completedCount" }, ({ min: completions }) => effortOnly(completions))
    .with({ type: "totalXp" }, ({ min: totalXp }) => effortOnly(Math.round(totalXp / XP_PER_EFFORT_UNIT)))
    .with({ type: "challengesSolved" }, ({ min: challenges }) => effortOnly(challenges * CHALLENGE_EFFORT))
    .with({ type: "streak" }, ({ min: streakDays }) => effortOnly(streakDays * STREAK_DAY_EFFORT))
    .with({ type: "gameStars" }, ({ min: gameStars }) => effortOnly(gameStars))
    .with({ type: "gamesPerfect" }, ({ min: perfectGames }) => effortOnly(perfectGames * PERFECT_GAME_EFFORT))
    .with({ type: "chaptersPerfect" }, ({ chapters }) => combineScopes(chapters.map(chapterStarsScope)))
    .with({ type: "secret" }, () => EMPTY_SCOPE)
    .with({ type: "shortcut" }, () => effortOnly(UNDERSTOOD_UNITS * SHORTCUT_CHAPTERS))
    .with({ type: "sectionFormats" }, ({ min: completions }) => effortOnly(completions))
    .with({ type: "sectionComplete" }, () => effortOnly(MASTERED_UNITS))
    .with({ type: "formatsAll" }, ({ formats }) => effortOnly(formats.length))
    .with({ type: "sectionsLevel" }, ({ sections, level }) => sectionsScope(sections, level))
    .with({ type: "chaptersLevel" }, ({ chapters, level }) => chaptersScope(chapters, level))
    .with({ type: "partLevel" }, ({ part, level }) => {
      const coreChapters = coreChaptersOf(part);
      return chaptersScope(coreChapters, level);
    })
    .with({ type: "allPartsLevel" }, ({ level }) => {
      const coreChapters = allCoreChapters();
      return chaptersScope(coreChapters, level);
    })
    .with({ type: "pathLevel" }, ({ path, level }) => {
      const pathChapters = pathEntries(path);
      return chaptersScope(pathChapters, level);
    })
    .with({ type: "allOf" }, ({ rules }) => combineScopes(rules.map(ruleScope)))
    .with({ type: "anyOf" }, ({ rules }) => anyOfScope(rules))
    .otherwise(() => EMPTY_SCOPE);
}
