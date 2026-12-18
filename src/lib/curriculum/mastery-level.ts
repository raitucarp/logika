/** 0 untouched · 1 dijejak (any format) · 2 dipahami (one format from every group) · 3 dikuasai (all formats). */
export type MasteryLevel = 0 | 1 | 2 | 3;

export const UNTOUCHED_LEVEL = 0 satisfies MasteryLevel;
export const TRACED_LEVEL = 1 satisfies MasteryLevel;
export const UNDERSTOOD_LEVEL = 2 satisfies MasteryLevel;
export const MASTERED_LEVEL = 3 satisfies MasteryLevel;

/** Every status a chapter can show, from not yet published to mastered, in the order the legend lists them. */
export const NODE_STATUSES = [
  "belum-terbit",
  "belum-siap",
  "siap",
  "jalan-pintas",
  "dijejak",
  "dipahami",
  "dikuasai",
] as const;
export type NodeStatus = (typeof NODE_STATUSES)[number];

export type ChapterLevels = Readonly<Record<string, MasteryLevel>>;

/** Formats done per catalogue section id. */
export type FormatsBySection = Readonly<Record<string, readonly string[]>>;

export interface LearnerProgress {
  readonly done: FormatsBySection;
  readonly levels: ChapterLevels;
}
