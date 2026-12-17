import { match } from "ts-pattern";
import type { GamificationSnapshot } from "@/store/atoms";
import { FORMAT_SEQUENCE } from "@/data/catalog";
import { CURRICULUM_NODES, NODES_BY_PART, LEARNING_PATHS, membersOfEntry } from "@/lib/curriculum/graph";
import {
  entriesLevel,
  nodeReady,
  sectionLevel,
  type LearnerProgress,
  type MasteryLevel,
} from "@/lib/curriculum/mastery";
import { chapterPerfect, perfectGameCount, type GameStarsBySlug } from "./points-earned";

/**
 * Declarative badge unlock rules, stored in `data/gamification/badges/*.json`.
 * Add a new badge by writing a rule in JSON — no code change needed.
 * Chapters and sections are OpenLogic ids (`fol.com`, `sfr.set.rus`); `@group` means any member of a group.
 */
export type BadgeRule =
  | { type: "completedCount"; min: number }
  | { type: "totalXp"; min: number }
  | { type: "challengesSolved"; min: number }
  | { type: "streak"; min: number }
  | { type: "gameStars"; min: number }
  | { type: "gamesPerfect"; min: number }
  | { type: "chaptersPerfect"; chapters: string[] }
  | { type: "secret"; flag: string }
  | { type: "shortcut" }
  | { type: "sectionFormats"; sectionId: string; min: number }
  | { type: "sectionComplete"; sectionId: string }
  | { type: "formatsAll"; formats: string[] }
  | { type: "sectionsLevel"; sections: string[]; level: MasteryLevel }
  | { type: "chaptersLevel"; chapters: string[]; level: MasteryLevel }
  | { type: "partLevel"; part: string; level: MasteryLevel }
  | { type: "allPartsLevel"; level: MasteryLevel }
  | { type: "pathLevel"; path: string; level: MasteryLevel }
  | { type: "anyOf"; rules: BadgeRule[] }
  | { type: "allOf"; rules: BadgeRule[] };

/** Everything a rule can look at: the stored snapshot plus what is derived from it or kept elsewhere. */
export interface BadgeContext {
  snap: GamificationSnapshot;
  progress: LearnerProgress;
  gameStars: number;
  games: GameStarsBySlug;
  secrets: string[];
}

/** Required chapters of a part: optional side chapters do not count, unless the whole part is optional. */
export const coreChaptersOf = (part: string) => {
  const nodes = NODES_BY_PART[part] ?? [];
  const core = nodes.filter((n) => !n.optional);
  return (core.length > 0 ? core : nodes).map((n) => n.id);
};

export const allCoreChapters = () => CURRICULUM_NODES.filter((n) => !n.optional).map((n) => n.id);

export const pathEntries = (pathId: string) => LEARNING_PATHS.find((p) => p.id === pathId)?.chapters ?? [];

const countSection = (snap: GamificationSnapshot, sectionId: string) =>
  snap.completedKeys.filter((k) => k.startsWith(`${sectionId}:`)).length;

const chaptersAt = (entries: string[], level: MasteryLevel, ctx: BadgeContext) =>
  entries.length > 0 && entriesLevel(entries.map(membersOfEntry), ctx.progress.levels) >= level;

export function evaluateBadgeRule(rule: BadgeRule, ctx: BadgeContext): boolean {
  const { snap } = ctx;
  return match(rule)
    .with({ type: "completedCount" }, (r) => snap.completedKeys.length >= r.min)
    .with({ type: "totalXp" }, (r) => snap.totalXp >= r.min)
    .with({ type: "challengesSolved" }, (r) => snap.challengesSolved.length >= r.min)
    .with({ type: "streak" }, (r) => snap.streakDays >= r.min)
    .with({ type: "gameStars" }, (r) => ctx.gameStars >= r.min)
    .with({ type: "gamesPerfect" }, (r) => perfectGameCount(ctx.games) >= r.min)
    .with({ type: "chaptersPerfect" }, (r) => r.chapters.every((id) => chapterPerfect(id, ctx.games)))
    .with({ type: "secret" }, (r) => ctx.secrets.includes(r.flag))
    .with({ type: "shortcut" }, () =>
      CURRICULUM_NODES.some((n) => ctx.progress.levels[n.id] >= 2 && !nodeReady(n.id, ctx.progress.levels))
    )
    .with({ type: "sectionFormats" }, (r) => countSection(snap, r.sectionId) >= r.min)
    .with({ type: "sectionComplete" }, (r) => countSection(snap, r.sectionId) >= FORMAT_SEQUENCE.length)
    .with({ type: "formatsAll" }, (r) => r.formats.every((f) => snap.completedKeys.some((k) => k.endsWith(`:${f}`))))
    .with({ type: "sectionsLevel" }, (r) => r.sections.every((s) => sectionLevel(s, ctx.progress) >= r.level))
    .with({ type: "chaptersLevel" }, (r) => chaptersAt(r.chapters, r.level, ctx))
    .with({ type: "partLevel" }, (r) => chaptersAt(coreChaptersOf(r.part), r.level, ctx))
    .with({ type: "allPartsLevel" }, (r) => chaptersAt(allCoreChapters(), r.level, ctx))
    .with({ type: "pathLevel" }, (r) => chaptersAt(pathEntries(r.path), r.level, ctx))
    .with({ type: "anyOf" }, (r) => r.rules.some((sub) => evaluateBadgeRule(sub, ctx)))
    .with({ type: "allOf" }, (r) => r.rules.every((sub) => evaluateBadgeRule(sub, ctx)))
    // Rules come from JSON: an unknown type never unlocks anything instead of crashing the profile.
    .otherwise(() => false);
}
