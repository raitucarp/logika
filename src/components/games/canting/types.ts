/**
 * Data shapes for "Canting Satu Titik". Every word the player reads comes
 * from `src/data/games/fungsi-sebagai-relasi.json`; code only references keys.
 *
 * A cloth on the gawangan is a grid: columns are the members of the daerah
 * asal A, rows the members of the daerah kawan B (listed bottom to top). A
 * wax dot in column x and row y records the pair ⟨x, y⟩, so the dots of a
 * cloth are a relation R ⊆ A × B, the graph of a function exactly when every
 * column carries exactly one dot.
 */

export type { Labels } from "./labels";

/** A wax dot ⟨column, row⟩. */
export type PairSpec = [string, string];

export interface MemberSpec {
  /** Key and in-world label (Unicode), e.g. "J" or "nila". */
  id: string;
  /** Full name for notes and toasts, e.g. "Jlamprang" or "biru nila". */
  name: string;
  /** Swatch colour of a row (members of the daerah kawan only). */
  color?: string;
}

export interface ClothSpec {
  /** Columns (members of A), left to right. */
  cols: string[];
  /** Rows (members of B), bottom to top. */
  rows: string[];
  /** Dots already on the cloth: fixed pattern dots (paint) or the cloth to inspect. */
  dots?: PairSpec[];
  /** Sign above the gawangan, e.g. "f : A → B". */
  sign?: string;
}

/**
 * Clues of a painting order: a value f(x) = y, an image f[C] = Y, the range
 * (daerah hasil) of f, or a restriction f↾C given as its pairs.
 */
export type ClueSpec =
  | { kind: "value"; col: string; row: string }
  | { kind: "image"; cols: string[]; rows: string[] }
  | { kind: "range"; rows: string[] }
  | { kind: "restrict"; pairs: PairSpec[] };

export interface OptionSpec {
  text: string;
  correct?: boolean;
  /** Why this answer is right or wrong (toast). */
  why: string;
}

export type Speaker = "darsih" | "laras" | "liong";

interface StepBase {
  who: Speaker;
  /** Short panel title. */
  title: string;
  /** What the speaker asks (toast when the step opens). */
  intro: string;
  /** Added to the explanation of a mistake in this step. */
  hint: string;
}

/** Paint the cloth so it is the graph of a function that meets every clue, then dye it. */
export interface PaintStep extends StepBase {
  kind: "paint";
  cloth: ClothSpec;
  /** Dots each row must hold, by row id (rows left out show no number). */
  counts?: Record<string, number>;
  clues?: ClueSpec[];
}

/** Babah Liong's cloth: accept it, or reject it by clicking every faulty column. */
export interface InspectStep extends StepBase {
  kind: "inspect";
  cloth: ClothSpec;
}

/** Cut the painted cloth down to the columns `keep` (the restriction f↾C). */
export interface CutStep extends StepBase {
  kind: "cut";
  keep: string[];
}

/** Mark the rows of f[C] for the columns still on the cloth (all columns: the range). */
export interface ImageStep extends StepBase {
  kind: "image";
}

/** A question about the cloth; `twin` hangs a second gawangan with the same dots and these rows. */
export interface AskStep extends StepBase {
  kind: "ask";
  question: string;
  options: OptionSpec[];
  twin?: { rows: string[]; sign?: string };
}

export type StepSpec = PaintStep | InspectStep | CutStep | ImageStep | AskStep;

export interface Spec {
  domain: MemberSpec[];
  codomain: MemberSpec[];
  steps: StepSpec[];
  /** Wax for the whole level: every dot uses one. */
  wax: number;
  /** How often the canting may be lifted (a dot scraped off). */
  lifts: number;
  /** Mistakes the level forgives; the level is lost when they are used up. */
  chances: number;
  /** Most faults (lifts + 2 per mistake) for three and for two stars (default `[0, 2]`). */
  stars?: [number, number];
}
