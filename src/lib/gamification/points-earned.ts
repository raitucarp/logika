/**
 * Points a learner holds, worked out again from their progress every time it changes: completed formats,
 * solved lab challenges, best game stars and the bonuses of understood or mastered chapters and stages.
 * Nothing is added up by hand, so a better weighting or a newly counted source reaches old progress too.
 */
import { clamp, flatMap, sumBy, toPairs, values } from "lodash-es";
import { OPENLOGIC_PARTS, type SectionNode } from "@/data/catalog";
import { parseCompletionKey } from "@/lib/completion-key";
import { PUBLISHED_SECTIONS } from "@/lib/curriculum/graph";
import { chapterLevel, formatsBySection } from "@/lib/curriculum/mastery";
import type { GamificationSnapshot } from "@/store/atoms";
import {
  CHALLENGE_SECTION,
  SECTION_BY_SLUG,
  STARS_PER_LEVEL,
  WEIGHTS,
  challengePoints,
  chapterBonus,
  formatPoints,
  liveSectionsOf,
  liveSectionsOfPart,
  maxStars,
  partBonus,
  starPoints,
} from "./points";

/** Best stars per level, per game (keyed by topic slug), as the games keep them. */
export type GameStarsBySlug = Readonly<Record<string, Readonly<Record<string, number>>>>;

export interface PointsBreakdown {
  readonly formats: number;
  readonly challenges: number;
  readonly stars: number;
  readonly bonuses: number;
  readonly total: number;
}

type Progress = Pick<GamificationSnapshot, "completedKeys" | "challengesSolved">;
type GameSection = Pick<SectionNode, "id" | "slug">;

const NO_LEVEL_STARS: Readonly<Record<string, number>> = {};
const NO_LEVELS: readonly string[] = [];

/** Stars of the levels a topic's game has now; each level counts its best result, at most three. */
export const starsOfSection = (sectionId: string, levelStars: Readonly<Record<string, number>> = NO_LEVEL_STARS) => {
  const gameLevels = WEIGHTS[sectionId]?.levels ?? NO_LEVELS;
  return sumBy(gameLevels, (level) => {
    const bestStars = levelStars[level] ?? 0;
    return clamp(bestStars, 0, STARS_PER_LEVEL);
  });
};

const isPerfect = (section: GameSection, games: GameStarsBySlug) => {
  const { id, slug } = section;
  const starsAvailable = maxStars(id);
  const starsHeld = starsOfSection(id, games[slug]);
  return starsAvailable > 0 && starsHeld >= starsAvailable;
};

/** Games whose every level holds three stars. */
export const perfectGameCount = (games: GameStarsBySlug) => {
  const gameSections = values(SECTION_BY_SLUG);
  return gameSections.filter((section) => isPerfect(section, games)).length;
};

/** Every game of an OpenLogic chapter's published topics at full stars (false while it has none). */
export const chapterPerfect = (chapterId: string, games: GameStarsBySlug) => {
  const publishedSections = PUBLISHED_SECTIONS[chapterId] ?? [];
  const sectionsWithGames = publishedSections.filter(({ id }) => maxStars(id) > 0);
  const hasGames = sectionsWithGames.length > 0;
  return hasGames && sectionsWithGames.every((section) => isPerfect(section, games));
};

const formatsEarned = (completedKeys: readonly string[]) =>
  sumBy(completedKeys, (completionKey) => {
    const { sectionId, formatSlug } = parseCompletionKey(completionKey);
    return formatPoints(sectionId, formatSlug);
  });

const challengesEarned = (challengesSolved: readonly string[]) =>
  sumBy(challengesSolved, (challengeId) => challengePoints(CHALLENGE_SECTION[challengeId]));

const starsEarned = (games: GameStarsBySlug) => {
  const gameEntries = toPairs(games);
  return sumBy(gameEntries, ([slug, levelStars]) => {
    const section = SECTION_BY_SLUG[slug];
    if (!section) return 0;
    const { id } = section;
    return starsOfSection(id, levelStars) * starPoints(id);
  });
};

const bonusesEarned = (completedKeys: readonly string[]) => {
  const done = formatsBySection(completedKeys);
  const allChapters = flatMap(OPENLOGIC_PARTS, ({ chapters }) => chapters);
  const liveChapters = allChapters.filter((chapter) => liveSectionsOf(chapter).length > 0);
  const liveParts = OPENLOGIC_PARTS.filter((part) => liveSectionsOfPart(part).length > 0);
  const chapterBonuses = sumBy(liveChapters, (chapter) => {
    const liveSections = liveSectionsOf(chapter);
    const level = chapterLevel(liveSections, done);
    return chapterBonus(chapter, level);
  });
  const partBonuses = sumBy(liveParts, (part) => {
    const liveSections = liveSectionsOfPart(part);
    const level = chapterLevel(liveSections, done);
    return partBonus(part, level);
  });
  return chapterBonuses + partBonuses;
};

export function pointsBreakdown(progress: Progress, games: GameStarsBySlug): PointsBreakdown {
  const { completedKeys, challengesSolved } = progress;
  const formats = formatsEarned(completedKeys);
  const challenges = challengesEarned(challengesSolved);
  const stars = starsEarned(games);
  const bonuses = bonusesEarned(completedKeys);
  const total = formats + challenges + stars + bonuses;
  return { formats, challenges, stars, bonuses, total };
}
