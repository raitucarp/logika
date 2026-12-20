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
  readonly title: string;
  /** The board's lines (the task or the question), one short line each. */
  readonly lines: string[];
  /** Told with a wrong answer and by the hint button. */
  readonly hint: string;
  /** Said when the round is done. */
  readonly done: string;
}

/** Draw the raking path: pan after pan, each gets the next tally number. */
export interface RakeRound extends RoundBase {
  readonly kind: "rake";
  /** The lanes, or (with `choose`) the lane systems offered on the board. */
  readonly lanes?: Lanes;
  readonly choose?: Lanes[];
  /** How many pans are raked (counted from the start of the field) when the round is done. */
  readonly goal?: number;
  /** Mas Hasan's stakes: pans that must have a number when the round is done. */
  readonly flags?: Pan[];
  /** Nurul's pencilled numbers: the pan `"n,m"` must get exactly this number. */
  readonly clues?: Record<string, number>;
  /** Mas Hasan's endless plan: the round ends when the path walks off the visible edge along its lane. */
  readonly trap?: boolean;
  /** Nurul wipes the tally: the path starts again at ⟨0, 0⟩. */
  readonly fresh?: boolean;
}

/** A question about the zig-zag order: pick an option, or click the pan that gets a number. */
export interface AskRound extends RoundBase {
  readonly kind: "ask";
  readonly options?: string[];
  /** Index of the right option. */
  readonly answer?: number;
  /** Why each option is wrong (same order as `options`; the right one may be empty). */
  readonly whys?: string[];
  /** The pan to click (the pan that gets the number asked about). */
  readonly pick?: Pan;
  /** Mas Hasan's stake on the pan the question names (inside the field or beyond its edge). */
  readonly flag?: Pan;
}

export type Round = RakeRound | AskRound;

export interface Specification {
  /** The visible corner of the endless field. */
  readonly rows: number;
  readonly columns: number;
  /** A finite field walled by the sea (no pans beyond the edge). */
  readonly closed?: boolean;
  /** The first axis label (0 for ℕ, 1 for the positive integers ℤ⁺). */
  readonly axisStart?: number;
  /** Axis labels (default axisStart, axisStart + 1, …). */
  readonly rowLabels?: string[];
  readonly columnLabels?: string[];
  /** Explicit pan names `"n,m"` → text (default: the `panName` label with the axis labels). */
  readonly names?: Record<string, string>;
  /** The first tally number (default 0). */
  readonly offset?: number;
  /** Pans already raked in the source's zig-zag order when the level starts. */
  readonly preset?: number;
  readonly rounds: Round[];
  /** Mas Hasan's patience: every mistake costs one; the level is lost when none is left. */
  readonly patience: number;
  /** Highest cost (2 per mistake, 1 per undo or hint) for three and for two stars (default `[1, 4]`). */
  readonly slack?: [number, number];
}
