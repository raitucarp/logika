/** Turns a change in the learner's progress into the events Google Analytics hears about. */
import { compact, difference, map } from "lodash-es";
import { lessonFamilyOf } from "@/lib/analytics/activity-family";
import { topicParamsOf } from "@/lib/analytics/topic-params";
import type { AnalyticsEvent } from "@/lib/analytics/track";
import { parseCompletionKey } from "@/lib/completion-key";
import type { GamificationSnapshot } from "@/store/atoms";
import { BADGE_BY_ID } from "./badges";
import { getRankForXp } from "./tiers";

type Progress = GamificationSnapshot;
type PointSource = "lesson" | "challenge" | "star";

const CATEGORIES = {
  points: "gamifikasi_poin",
  badge: "gamifikasi_lencana",
  rank: "gamifikasi_gelar",
  streak: "gamifikasi_rangkaian_hari",
  challenge: "belajar_interaktif",
} as const;

/** Finishing a cerpen is `story_complete`, finishing a song `song_complete`, and so on. */
const lessonCompletedOf = (completionKey: string): AnalyticsEvent => {
  const { sectionId, formatSlug } = parseCompletionKey(completionKey);
  const { prefix, category, place } = lessonFamilyOf(formatSlug, topicParamsOf(sectionId));
  return { name: `${prefix}_complete`, params: { event_category: category, ...place } };
};

const challengeSolvedOf = (challengeId: string): AnalyticsEvent => ({
  name: "lab_challenge_solved",
  params: { event_category: CATEGORIES.challenge, challenge_id: challengeId },
});

const badgeUnlockedOf = (badgeId: string): AnalyticsEvent => {
  const { name: badgeName, category: badgeCategory, rarity } = BADGE_BY_ID[badgeId];
  return {
    name: "badge_unlocked",
    params: {
      event_category: CATEGORIES.badge,
      badge_id: badgeId,
      badge_name: badgeName,
      badge_category: badgeCategory,
      rarity: rarity.id,
    },
  };
};

/** Outside lessons and challenges, points come from game stars only. */
const pointSourceOf = (lessonCount: number, challengeCount: number): PointSource => {
  if (lessonCount > 0) return "lesson";
  return challengeCount > 0 ? "challenge" : "star";
};

const pointsEarnedOf = (before: Progress, after: Progress, source: PointSource): AnalyticsEvent | null => {
  const points = after.totalXp - before.totalXp;
  if (points <= 0) return null;
  return {
    name: `${source}_points_earned`,
    params: { event_category: CATEGORIES.points, points, total_points: after.totalXp },
  };
};

const rankReachedOf = (before: Progress, after: Progress): AnalyticsEvent | null => {
  const { current: rankBefore } = getRankForXp(before.totalXp);
  const { current: rankAfter } = getRankForXp(after.totalXp);
  if (rankAfter.level <= rankBefore.level) return null;
  return {
    name: "rank_reached",
    params: { event_category: CATEGORIES.rank, rank: rankAfter.title, rank_level: rankAfter.level },
  };
};

const streakGrownOf = (before: Progress, after: Progress): AnalyticsEvent | null => {
  if (after.streakDays <= before.streakDays) return null;
  return { name: "streak_extended", params: { event_category: CATEGORIES.streak, streak_days: after.streakDays } };
};

/** Everything that happened between two snapshots: lessons, challenges, points, badges, a new rank, the streak. */
export const eventsBetween = (before: Progress, after: Progress): AnalyticsEvent[] => {
  const newLessons = difference(after.completedKeys, before.completedKeys);
  const newChallenges = difference(after.challengesSolved, before.challengesSolved);
  const newBadges = difference(after.unlockedBadges, before.unlockedBadges);
  const pointSource = pointSourceOf(newLessons.length, newChallenges.length);
  return compact([
    ...map(newLessons, lessonCompletedOf),
    ...map(newChallenges, challengeSolvedOf),
    pointsEarnedOf(before, after, pointSource),
    ...map(newBadges, badgeUnlockedOf),
    rankReachedOf(before, after),
    streakGrownOf(before, after),
  ]);
};
