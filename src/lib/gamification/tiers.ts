import { clamp, findLastIndex } from "lodash-es";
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
  const index = Math.max(0, findLastIndex(RANK_TIERS, (tier) => xp >= tier.minXp));
  const current = RANK_TIERS[index];
  const next = RANK_TIERS[index + 1] ?? null;
  if (!next) return { current, next: null, progressPct: 100 };
  const progress = (xp - current.minXp) / (next.minXp - current.minXp);
  return { current, next, progressPct: clamp(Math.round(progress * 100), 0, 100) };
}
