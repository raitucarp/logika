import { match } from "ts-pattern";
import type { GamificationSnapshot } from "@/store/atoms";
import { FORMAT_SEQUENCE } from "@/data/catalog";

/**
 * Declarative badge unlock rules, stored in `data/gamification/tiers.json`.
 * Add a new badge by writing a rule in JSON — no code change needed.
 */
export type BadgeRule =
  | { type: "completedCount"; min: number }
  | { type: "totalXp"; min: number }
  | { type: "challengesSolved"; min: number }
  | { type: "sectionFormats"; sectionId: string; min: number }
  | { type: "sectionComplete"; sectionId: string }
  | { type: "formatsAll"; formats: string[] }
  | { type: "anyOf"; rules: BadgeRule[] }
  | { type: "allOf"; rules: BadgeRule[] };

function countSection(snap: GamificationSnapshot, sectionId: string): number {
  return snap.completedKeys.filter((k) => k.startsWith(`${sectionId}:`)).length;
}

export function evaluateBadgeRule(rule: BadgeRule, snap: GamificationSnapshot): boolean {
  return match(rule)
    .with({ type: "completedCount" }, (r) => snap.completedKeys.length >= r.min)
    .with({ type: "totalXp" }, (r) => snap.totalXp >= r.min)
    .with({ type: "challengesSolved" }, (r) => snap.challengesSolved.length >= r.min)
    .with({ type: "sectionFormats" }, (r) => countSection(snap, r.sectionId) >= r.min)
    .with({ type: "sectionComplete" }, (r) => countSection(snap, r.sectionId) >= FORMAT_SEQUENCE.length)
    .with({ type: "formatsAll" }, (r) => r.formats.every((f) => snap.completedKeys.some((k) => k.endsWith(`:${f}`))))
    .with({ type: "anyOf" }, (r) => r.rules.some((sub) => evaluateBadgeRule(sub, snap)))
    .with({ type: "allOf" }, (r) => r.rules.every((sub) => evaluateBadgeRule(sub, snap)))
    // Rules come from JSON: an unknown type never unlocks anything instead of crashing the profile.
    .otherwise(() => false);
}
