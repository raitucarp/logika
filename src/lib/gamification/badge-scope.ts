/**
 * What a badge rule asks of the curriculum: how much effort it takes (which sets its rarity) and how much
 * of the content it needs is published yet (a badge over unpublished chapters waits instead of teasing).
 */
import { constant, map, maxBy, min } from "lodash-es";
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
import type { MasteryLevel } from "@/lib/curriculum/mastery-level";

interface WhenCompletedCountInput {
  min: number;
}

interface WhenChaptersPerfectInput {
  chapters: readonly string[];
}

interface WhenFormatsAllInput {
  formats: readonly string[];
}

interface WhenSectionsLevelInput {
  sections: readonly string[];
  level: MasteryLevel;
}

interface WhenChaptersLevelInput {
  chapters: readonly string[];
  level: MasteryLevel;
}

interface WhenPartLevelInput {
  part: string;
  level: MasteryLevel;
}

interface WhenAllPartsLevelInput {
  level: MasteryLevel;
}

interface WhenPathLevelInput {
  path: string;
  level: MasteryLevel;
}

interface WhenAllOfInput {
  rules: readonly BadgeRule[];
}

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
  const hasAttainable = ({ attainable }: BadgeScope) => attainable;
  const reachableScopes = optionScopes.filter(hasAttainable);
  const representative = maxBy(reachableScopes, "published") ?? optionScopes[0] ?? EMPTY_SCOPE;
  const attainable = reachableScopes.length > 0;
  const effort = min(map(optionScopes, "effort")) ?? 0;
  return { ...representative, attainable, effort };
};

const whenCompletedCount = ({ min: completions }: WhenCompletedCountInput) => effortOnly(completions);
const whenTotalXp = ({ min: totalXp }: WhenCompletedCountInput) => effortOnly(Math.round(totalXp / XP_PER_EFFORT_UNIT));
const whenChallengesSolved = ({ min: challenges }: WhenCompletedCountInput) =>
  effortOnly(challenges * CHALLENGE_EFFORT);
const whenStreak = ({ min: streakDays }: WhenCompletedCountInput) => effortOnly(streakDays * STREAK_DAY_EFFORT);
const whenGameStars = ({ min: gameStars }: WhenCompletedCountInput) => effortOnly(gameStars);
const whenGamesPerfect = ({ min: perfectGames }: WhenCompletedCountInput) =>
  effortOnly(perfectGames * PERFECT_GAME_EFFORT);
const whenChaptersPerfect = ({ chapters }: WhenChaptersPerfectInput) => combineScopes(chapters.map(chapterStarsScope));
const whenShortcut = () => effortOnly(UNDERSTOOD_UNITS * SHORTCUT_CHAPTERS);
const whenSectionComplete = () => effortOnly(MASTERED_UNITS);
const whenFormatsAll = ({ formats }: WhenFormatsAllInput) => effortOnly(formats.length);
const whenSectionsLevel = ({ sections, level }: WhenSectionsLevelInput) => sectionsScope(sections, level);
const whenChaptersLevel = ({ chapters, level }: WhenChaptersLevelInput) => chaptersScope(chapters, level);
const whenPartLevel = ({ part, level }: WhenPartLevelInput) => {
  const coreChapters = coreChaptersOf(part);
  return chaptersScope(coreChapters, level);
};
const whenAllPartsLevel = ({ level }: WhenAllPartsLevelInput) => {
  const coreChapters = allCoreChapters();
  return chaptersScope(coreChapters, level);
};
const whenPathLevel = ({ path, level }: WhenPathLevelInput) => {
  const pathChapters = pathEntries(path);
  return chaptersScope(pathChapters, level);
};

export function ruleScope(rule: BadgeRule): BadgeScope {
  const whenAllOf = ({ rules }: WhenAllOfInput) => combineScopes(rules.map(ruleScope));
  const whenAnyOf = ({ rules }: WhenAllOfInput) => anyOfScope(rules);
  return match(rule)
    .with({ type: "completedCount" }, whenCompletedCount)
    .with({ type: "totalXp" }, whenTotalXp)
    .with({ type: "challengesSolved" }, whenChallengesSolved)
    .with({ type: "streak" }, whenStreak)
    .with({ type: "gameStars" }, whenGameStars)
    .with({ type: "gamesPerfect" }, whenGamesPerfect)
    .with({ type: "chaptersPerfect" }, whenChaptersPerfect)
    .with({ type: "secret" }, constant(EMPTY_SCOPE))
    .with({ type: "shortcut" }, whenShortcut)
    .with({ type: "sectionFormats" }, whenCompletedCount)
    .with({ type: "sectionComplete" }, whenSectionComplete)
    .with({ type: "formatsAll" }, whenFormatsAll)
    .with({ type: "sectionsLevel" }, whenSectionsLevel)
    .with({ type: "chaptersLevel" }, whenChaptersLevel)
    .with({ type: "partLevel" }, whenPartLevel)
    .with({ type: "allPartsLevel" }, whenAllPartsLevel)
    .with({ type: "pathLevel" }, whenPathLevel)
    .with({ type: "allOf" }, whenAllOf)
    .with({ type: "anyOf" }, whenAnyOf)
    .otherwise(constant(EMPTY_SCOPE));
}
