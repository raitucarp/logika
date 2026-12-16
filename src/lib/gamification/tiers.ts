import { clamp, findLastIndex } from "lodash-es";
import tiersData from "@/data/gamification/tiers.json";

export { BADGE_DEFINITIONS, BADGE_BY_ID, BADGE_CATEGORIES, RARITIES, type BadgeDefinition } from "./badges";

export interface RankTier {
  level: number;
  title: string;
  minXp: number;
  emblem: string;
}

/** Fixed thresholds: they never move as new content is published, so no learner ever loses a title. */
export const RANK_TIERS: RankTier[] = tiersData.ranks as RankTier[];

export function getRankForXp(xp: number): {
  current: RankTier;
  next: RankTier | null;
  progressPct: number;
} {
  const index = Math.max(0, findLastIndex(RANK_TIERS, (tier) => xp >= tier.minXp));
  const current = RANK_TIERS[index];
  const next = RANK_TIERS[index + 1] ?? null;
  if (!next) return { current, next: null, progressPct: 100 };
  const progress = (xp - current.minXp) / (next.minXp - current.minXp);
  return { current, next, progressPct: clamp(Math.round(progress * 100), 0, 100) };
}
