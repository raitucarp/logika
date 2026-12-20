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
  SECTION_BY_SLUG,
  STARS_PER_LEVEL,
  WEIGHTS,
  chapterBonus,
  formatPoints,
  liveSectionsOf,
  liveSectionsOfPart,
  maxStars,
  partBonus,
  pointsOfChallenge,
  REVIEW_DAY_POINTS,
  starPoints,
} from "./points";
import type { ChapterNode, PartNode } from "@/data/catalog/types";

/** Best stars per level, per game (keyed by topic slug), as the games keep them. */
export type GameStarsBySlug = Readonly<Record<string, Readonly<Record<string, number>>>>;

export interface PointsBreakdown {
  readonly formats: number;
  readonly challenges: number;
  readonly stars: number;
  readonly bonuses: number;
  readonly reviews: number;
  readonly total: number;
}

/** Review days are optional so older callers that only count lessons and challenges keep working. */
type Progress = Pick<GamificationSnapshot, "completedKeys" | "challengesSolved"> &
  Partial<Pick<GamificationSnapshot, "reviewDays">>;
type GameSection = Pick<SectionNode, "id" | "slug">;

const NO_LEVEL_STARS: Readonly<Record<string, number>> = {};
const NO_LEVELS: readonly string[] = [];
const NO_REVIEW_DAYS: readonly string[] = [];

/** Stars of the levels a topic's game has now; each level counts its best result, at most three. */
export const starsOfSection = (sectionId: string, levelStars: Readonly<Record<string, number>> = NO_LEVEL_STARS) => {
  const gameLevels = WEIGHTS[sectionId]?.levels ?? NO_LEVELS;
  const readClamp = (level: string) => {
    const bestStars = levelStars[level] ?? 0;
    return clamp(bestStars, 0, STARS_PER_LEVEL);
  };
  return sumBy(gameLevels, readClamp);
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
  const isPerfectSection = (section: SectionNode) => isPerfect(section, games);
  return gameSections.filter(isPerfectSection).length;
};

/** Every game of an OpenLogic chapter's published topics at full stars (false while it has none). */
export const chapterPerfect = (chapterId: string, games: GameStarsBySlug) => {
  const publishedSections = PUBLISHED_SECTIONS[chapterId] ?? [];
  const isMaxStarsAboveZero = ({ id }: SectionNode) => maxStars(id) > 0;
  const sectionsWithGames = publishedSections.filter(isMaxStarsAboveZero);
  const hasGames = sectionsWithGames.length > 0;
  const isPerfectSection = (section: SectionNode) => isPerfect(section, games);
  return hasGames && sectionsWithGames.every(isPerfectSection);
};

const readFormatPoints = (completionKey: string) => {
  const { sectionId, formatSlug } = parseCompletionKey(completionKey);
  return formatPoints(sectionId, formatSlug);
};

const formatsEarned = (completedKeys: readonly string[]) => sumBy(completedKeys, readFormatPoints);

const challengesEarned = (challengesSolved: readonly string[]) => sumBy(challengesSolved, pointsOfChallenge);

const measureGamePoints = ([slug, levelStars]: [string, Readonly<Record<string, number>>]) => {
  const section = SECTION_BY_SLUG[slug];
  if (!section) return 0;
  const { id } = section;
  return starsOfSection(id, levelStars) * starPoints(id);
};

const starsEarned = (games: GameStarsBySlug) => {
  const gameEntries = toPairs(games);
  return sumBy(gameEntries, measureGamePoints);
};

const createAllChapter = ({ chapters }: PartNode) => chapters;
const isLiveChapter = (chapter: ChapterNode) => liveSectionsOf(chapter).length > 0;
const isLivePart = (part: PartNode) => liveSectionsOfPart(part).length > 0;

const bonusesEarned = (completedKeys: readonly string[]) => {
  const done = formatsBySection(completedKeys);
  const allChapters = flatMap(OPENLOGIC_PARTS, createAllChapter);
  const liveChapters = allChapters.filter(isLiveChapter);
  const liveParts = OPENLOGIC_PARTS.filter(isLivePart);
  const readChapterBonus = (chapter: ChapterNode) => {
    const liveSections = liveSectionsOf(chapter);
    const level = chapterLevel(liveSections, done);
    return chapterBonus(chapter, level);
  };
  const chapterBonuses = sumBy(liveChapters, readChapterBonus);
  const readPartBonus = (part: PartNode) => {
    const liveSections = liveSectionsOfPart(part);
    const level = chapterLevel(liveSections, done);
    return partBonus(part, level);
  };
  const partBonuses = sumBy(liveParts, readPartBonus);
  return chapterBonuses + partBonuses;
};

export function pointsBreakdown(progress: Progress, games: GameStarsBySlug): PointsBreakdown {
  const { completedKeys, challengesSolved, reviewDays = NO_REVIEW_DAYS } = progress;
  const formats = formatsEarned(completedKeys);
  const challenges = challengesEarned(challengesSolved);
  const stars = starsEarned(games);
  const bonuses = bonusesEarned(completedKeys);
  const reviews = reviewDays.length * REVIEW_DAY_POINTS;
  const total = formats + challenges + stars + bonuses + reviews;
  return { formats, challenges, stars, bonuses, reviews, total };
}
