import { clamp, findLastIndex } from "lodash-es";
import tiersData from "@/data/gamification/tiers.json";

export { BADGE_DEFINITIONS, BADGE_BY_ID, BADGE_CATEGORIES, RARITIES, type BadgeDefinition } from "./badges";

export interface RankTier {
  readonly level: number;
  readonly title: string;
  readonly minXp: number;
  readonly emblem: string;
}

export interface RankProgress {
  readonly current: RankTier;
  readonly next: RankTier | null;
  readonly progressPct: number;
}

const { ranks } = tiersData;
const MIN_PROGRESS_PCT = 0;
const FULL_PROGRESS_PCT = 100;

/** Fixed thresholds: they never move as new content is published, so no learner ever loses a title. */
export const RANK_TIERS: readonly RankTier[] = ranks;

export function getRankForXp(xp: number): RankProgress {
  const hasReached = ({ minXp }: RankTier) => xp >= minXp;
  const reachedIndex = findLastIndex(RANK_TIERS, hasReached);
  const currentIndex = Math.max(0, reachedIndex);
  const current = RANK_TIERS[currentIndex];
  const next = RANK_TIERS[currentIndex + 1] ?? null;
  if (!next) {
    const progressPct = FULL_PROGRESS_PCT;
    return { current, next, progressPct };
  }
  const { minXp: currentMinXp } = current;
  const { minXp: nextMinXp } = next;
  const progressRatio = (xp - currentMinXp) / (nextMinXp - currentMinXp);
  const roundedPct = Math.round(progressRatio * FULL_PROGRESS_PCT);
  const progressPct = clamp(roundedPct, MIN_PROGRESS_PCT, FULL_PROGRESS_PCT);
  return { current, next, progressPct };
}
