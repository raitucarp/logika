import type { GamificationSnapshot } from "@/store/atoms";
import tiersData from "@/data/gamification/tiers.json";
import { evaluateBadgeRule, type BadgeRule } from "./badge-rules";

export interface RankTier {
  level: number;
  title: string;
  minXp: number;
  emblem: string;
}

export const RANK_TIERS: RankTier[] = tiersData.ranks as RankTier[];

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  tier: "Perunggu" | "Perak" | "Emas";
  icon: string;
  check: (snap: GamificationSnapshot) => boolean;
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = tiersData.badges.map((b) => ({
  id: b.id,
  name: b.name,
  description: b.description,
  tier: b.tier as BadgeDefinition["tier"],
  icon: b.icon,
  check: (snap: GamificationSnapshot) => evaluateBadgeRule(b.rule as BadgeRule, snap),
}));

export function getRankForXp(xp: number): {
  current: RankTier;
  next: RankTier | null;
  progressPct: number;
} {
  let current = RANK_TIERS[0];
  let next: RankTier | null = RANK_TIERS[1];
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (xp >= RANK_TIERS[i].minXp) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] ?? null;
    }
  }
  if (!next) return { current, next: null, progressPct: 100 };
  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  return {
    current,
    next,
    progressPct: Math.min(100, Math.max(0, Math.round((gained / span) * 100))),
  };
}
