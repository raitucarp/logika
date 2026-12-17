/**
 * Points a learner holds, worked out again from their progress every time it changes: completed formats,
 * solved lab challenges, best game stars and the bonuses of understood or mastered chapters and stages.
 * Nothing is added up by hand, so a better weighting or a newly counted source reaches old progress too.
 */
import { clamp, flatMap, sumBy } from "lodash-es";
import { OPENLOGIC_PARTS } from "@/data/catalog";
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
export type GameStarsBySlug = Record<string, Record<string, number>>;

export interface PointsBreakdown {
  formats: number;
  challenges: number;
  stars: number;
  bonuses: number;
  total: number;
}

type Progress = Pick<
  GamificationSnapshot,
  "completedKeys" | "challengesSolved"
>;

/** Stars of the levels a topic's game has now; each level counts its best result, at most three. */
export const starsOfSection = (
  sectionId: string,
  progress: Record<string, number> = {},
) =>
  sumBy(WEIGHTS[sectionId]?.levels ?? [], (level) =>
    clamp(progress[level] ?? 0, 0, STARS_PER_LEVEL),
  );

const isPerfect = (
  section: { id: string; slug: string },
  games: GameStarsBySlug,
) =>
  maxStars(section.id) > 0 &&
  starsOfSection(section.id, games[section.slug]) >= maxStars(section.id);

/** Games whose every level holds three stars. */
export const perfectGameCount = (games: GameStarsBySlug) =>
  Object.values(SECTION_BY_SLUG).filter((section) => isPerfect(section, games))
    .length;

/** Every game of an OpenLogic chapter's published topics at full stars (false while it has none). */
export const chapterPerfect = (chapterId: string, games: GameStarsBySlug) => {
  const withGames = (PUBLISHED_SECTIONS[chapterId] ?? []).filter(
    (s) => maxStars(s.id) > 0,
  );
  return withGames.length > 0 && withGames.every((s) => isPerfect(s, games));
};

const formatsEarned = (keys: string[]) =>
  sumBy(keys, (key) => {
    const [sectionId, slug] = key.split(":");
    return formatPoints(sectionId, slug);
  });

const starsEarned = (games: GameStarsBySlug) =>
  sumBy(Object.entries(games), ([slug, progress]) => {
    const section = SECTION_BY_SLUG[slug];
    return section
      ? starsOfSection(section.id, progress) * starPoints(section.id)
      : 0;
  });

const bonusesEarned = (keys: string[]) => {
  const done = formatsBySection(keys);
  const chapters = flatMap(OPENLOGIC_PARTS, (part) => part.chapters).filter(
    (c) => liveSectionsOf(c).length > 0,
  );
  const parts = OPENLOGIC_PARTS.filter((p) => liveSectionsOfPart(p).length > 0);
  return (
    sumBy(chapters, (c) =>
      chapterBonus(c, chapterLevel(liveSectionsOf(c), done)),
    ) +
    sumBy(parts, (p) => partBonus(p, chapterLevel(liveSectionsOfPart(p), done)))
  );
};

export function pointsBreakdown(
  progress: Progress,
  games: GameStarsBySlug,
): PointsBreakdown {
  const formats = formatsEarned(progress.completedKeys);
  const challenges = sumBy(progress.challengesSolved, (id) =>
    challengePoints(CHALLENGE_SECTION[id]),
  );
  const stars = starsEarned(games);
  const bonuses = bonusesEarned(progress.completedKeys);
  return {
    formats,
    challenges,
    stars,
    bonuses,
    total: formats + challenges + stars + bonuses,
  };
}
