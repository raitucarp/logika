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
  switch (rule.type) {
    case "completedCount":
      return snap.completedKeys.length >= rule.min;
    case "totalXp":
      return snap.totalXp >= rule.min;
    case "challengesSolved":
      return snap.challengesSolved.length >= rule.min;
    case "sectionFormats":
      return countSection(snap, rule.sectionId) >= rule.min;
    case "sectionComplete":
      return countSection(snap, rule.sectionId) >= FORMAT_SEQUENCE.length;
    case "formatsAll":
      return rule.formats.every((f) => snap.completedKeys.some((k) => k.endsWith(`:${f}`)));
    case "anyOf":
      return rule.rules.some((r) => evaluateBadgeRule(r, snap));
    case "allOf":
      return rule.rules.every((r) => evaluateBadgeRule(r, snap));
    default:
      return false;
  }
}
