/**
 * Data shapes for "Garu Garam Kalianget". Every word the player reads comes
 * from `src/data/games/zig-zag-cantor.json`; code only references keys.
 * A pan is named by its row and column, ⟨n, m⟩, written `[n, m]` in the data.
 */

export type { Labels } from "./labels";

export type Pan = [number, number];

/**
 * How the field is cut into lanes. Pak Rasyid finishes the lane he is in
 * before he starts the next one, in order: lane 0, lane 1, lane 2, …
 * Rows and columns never end; short diagonals and square shells do.
 * `free` is one lane: the whole (closed) field.
 */
export type Lanes = "free" | "rows" | "cols" | "diagonals" | "shells";

interface RoundBase {
  /** Short title on Nurul's tally board. */
  title: string;
  /** The board's lines (the task or the question), one short line each. */
  lines: string[];
  /** Told with a wrong answer and by the hint button. */
  hint: string;
  /** Said when the round is done. */
  done: string;
}

/** Draw the raking path: pan after pan, each gets the next tally number. */
export interface RakeRound extends RoundBase {
  kind: "rake";
  /** The lanes, or (with `choose`) the lane systems offered on the board. */
  lanes?: Lanes;
  choose?: Lanes[];
  /** How many pans are raked (counted from the start of the field) when the round is done. */
  goal?: number;
  /** Mas Hasan's stakes: pans that must have a number when the round is done. */
  flags?: Pan[];
  /** Nurul's pencilled numbers: the pan `"n,m"` must get exactly this number. */
  clues?: Record<string, number>;
  /** Mas Hasan's endless plan: the round ends when the path walks off the visible edge along its lane. */
  trap?: boolean;
  /** Nurul wipes the tally: the path starts again at ⟨0, 0⟩. */
  fresh?: boolean;
}

/** A question about the zig-zag order: pick an option, or click the pan that gets a number. */
export interface AskRound extends RoundBase {
  kind: "ask";
  options?: string[];
  /** Index of the right option. */
  answer?: number;
  /** Why each option is wrong (same order as `options`; the right one may be empty). */
  whys?: string[];
  /** The pan to click (the pan that gets the number asked about). */
  pick?: Pan;
  /** Mas Hasan's stake on the pan the question names (inside the field or beyond its edge). */
  flag?: Pan;
}

export type Round = RakeRound | AskRound;

export interface Spec {
  /** The visible corner of the endless field. */
  rows: number;
  cols: number;
  /** A finite field walled by the sea (no pans beyond the edge). */
  closed?: boolean;
  /** The first axis label (0 for ℕ, 1 for the positive integers ℤ⁺). */
  axisStart?: number;
  /** Axis labels (default axisStart, axisStart + 1, …). */
  rowLabels?: string[];
  colLabels?: string[];
  /** Explicit pan names `"n,m"` → text (default: the `panName` label with the axis labels). */
  names?: Record<string, string>;
  /** The first tally number (default 0). */
  offset?: number;
  /** Pans already raked in the source's zig-zag order when the level starts. */
  preset?: number;
  rounds: Round[];
  /** Mas Hasan's patience: every mistake costs one; the level is lost when none is left. */
  patience: number;
  /** Highest cost (2 per mistake, 1 per undo or hint) for three and for two stars (default `[1, 4]`). */
  slack?: [number, number];
}
