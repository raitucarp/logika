import type { GamificationSnapshot } from "@/store/atoms";
import { FORMAT_SEQUENCE } from "@/data/catalog";
import tiersData from "@/data/gamification/tiers.json";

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

const BADGE_PREDICATES: Record<string, (snap: GamificationSnapshot) => boolean> = {
  "langkah-pertama": (s) => s.completedKeys.length >= 1,
  "penjelajah-ekstensionalitas": (s) =>
    s.completedKeys.filter((k) => k.startsWith("sfr-set-bas:")).length >= 5,
  "penjelajah-himpunan-bagian": (s) =>
    s.completedKeys.filter((k) => k.startsWith("sfr-set-sub:")).length >= 5,
  "pembaca-sastra": (s) =>
    s.completedKeys.some((k) => k.endsWith(":cerpen")) &&
    s.completedKeys.some((k) => k.endsWith(":fabel")) &&
    s.completedKeys.some((k) => k.endsWith(":puisi")),
  "ilmuwan-interaktif": (s) =>
    s.challengesSolved.length >= 1 || s.completedKeys.some((k) => k.endsWith(":interaktif")),
  "dialektika-sokrates": (s) => s.completedKeys.some((k) => k.endsWith(":sokrates")),
  "sinematografer-bukti": (s) =>
    s.completedKeys.some((k) => k.endsWith(":animasi")) &&
    s.completedKeys.some((k) => k.endsWith(":imajinasi")),
  "tuntas-ekstensionalitas": (s) =>
    s.completedKeys.filter((k) => k.startsWith("sfr-set-bas:")).length >= FORMAT_SEQUENCE.length,
  "kolektor-seribu": (s) => s.totalXp >= 1000,
};

export const BADGE_DEFINITIONS: BadgeDefinition[] = tiersData.badges.map((b) => ({
  id: b.id,
  name: b.name,
  description: b.description,
  tier: b.tier as BadgeDefinition["tier"],
  icon: b.icon,
  check: BADGE_PREDICATES[b.id] ?? (() => false),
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
