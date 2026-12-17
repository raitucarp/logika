import type { LearnerProgress, MasteryLevel } from "@/lib/curriculum/mastery-level";
import type { GamificationSnapshot } from "@/store/atoms";
import type { GameStarsBySlug } from "./points-earned";

/**
 * Declarative badge unlock rules, stored in `data/gamification/badges/*.json`.
 * Add a new badge by writing a rule in JSON — no code change needed.
 * Chapters and sections are OpenLogic ids (`fol.com`, `sfr.set.rus`); `@group` means any member of a group.
 */
export type BadgeRule =
  | { readonly type: "completedCount"; readonly min: number }
  | { readonly type: "totalXp"; readonly min: number }
  | { readonly type: "challengesSolved"; readonly min: number }
  | { readonly type: "streak"; readonly min: number }
  | { readonly type: "gameStars"; readonly min: number }
  | { readonly type: "gamesPerfect"; readonly min: number }
  | { readonly type: "chaptersPerfect"; readonly chapters: readonly string[] }
  | { readonly type: "secret"; readonly flag: string }
  | { readonly type: "shortcut" }
  | { readonly type: "sectionFormats"; readonly sectionId: string; readonly min: number }
  | { readonly type: "sectionComplete"; readonly sectionId: string }
  | { readonly type: "formatsAll"; readonly formats: readonly string[] }
  | { readonly type: "sectionsLevel"; readonly sections: readonly string[]; readonly level: MasteryLevel }
  | { readonly type: "chaptersLevel"; readonly chapters: readonly string[]; readonly level: MasteryLevel }
  | { readonly type: "partLevel"; readonly part: string; readonly level: MasteryLevel }
  | { readonly type: "allPartsLevel"; readonly level: MasteryLevel }
  | { readonly type: "pathLevel"; readonly path: string; readonly level: MasteryLevel }
  | { readonly type: "anyOf"; readonly rules: readonly BadgeRule[] }
  | { readonly type: "allOf"; readonly rules: readonly BadgeRule[] };

/** Everything a rule can look at: the stored snapshot plus what is derived from it or kept elsewhere. */
export interface BadgeContext {
  readonly snapshot: GamificationSnapshot;
  readonly progress: LearnerProgress;
  readonly gameStars: number;
  readonly games: GameStarsBySlug;
  readonly secrets: readonly string[];
}
