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
export type PairSpecification = [string, string];

export interface MemberSpecification {
  /** Key and in-world label (Unicode), e.g. "J" or "nila". */
  readonly id: string;
  /** Full name for notes and toasts, e.g. "Jlamprang" or "biru nila". */
  readonly name: string;
  /** Swatch colour of a row (members of the daerah kawan only). */
  readonly color?: string;
}

export interface ClothSpecification {
  /** Columns (members of A), left to right. */
  readonly columns: string[];
  /** Rows (members of B), bottom to top. */
  readonly rows: string[];
  /** Dots already on the cloth: fixed pattern dots (paint) or the cloth to inspect. */
  readonly dots?: PairSpecification[];
  /** Sign above the gawangan, e.g. "f : A → B". */
  readonly sign?: string;
}

/**
 * Clues of a painting order: a value f(x) = y, an image f[C] = Y, the range
 * (daerah hasil) of f, or a restriction f↾C given as its pairs.
 */
export type ClueSpecification =
  | { readonly kind: "value"; readonly column: string; readonly row: string }
  | { readonly kind: "image"; readonly columns: string[]; readonly rows: string[] }
  | { readonly kind: "range"; readonly rows: string[] }
  | { readonly kind: "restrict"; readonly pairs: PairSpecification[] };

export interface OptionSpecification {
  readonly text: string;
  readonly correct?: boolean;
  /** Why this answer is right or wrong (toast). */
  readonly why: string;
}

export type Speaker = "darsih" | "laras" | "liong";

interface StepBase {
  readonly who: Speaker;
  /** Short panel title. */
  readonly title: string;
  /** What the speaker asks (toast when the step opens). */
  readonly intro: string;
  /** Added to the explanation of a mistake in this step. */
  readonly hint: string;
}

/** Paint the cloth so it is the graph of a function that meets every clue, then dye it. */
export interface PaintStep extends StepBase {
  readonly kind: "paint";
  readonly cloth: ClothSpecification;
  /** Dots each row must hold, by row id (rows left out show no number). */
  readonly counts?: Record<string, number>;
  readonly clues?: ClueSpecification[];
}

/** Babah Liong's cloth: accept it, or reject it by clicking every faulty column. */
export interface InspectStep extends StepBase {
  readonly kind: "inspect";
  readonly cloth: ClothSpecification;
}

/** Cut the painted cloth down to the columns `keep` (the restriction f↾C). */
export interface CutStep extends StepBase {
  readonly kind: "cut";
  readonly keep: string[];
}

/** Mark the rows of f[C] for the columns still on the cloth (all columns: the range). */
export interface ImageStep extends StepBase {
  readonly kind: "image";
}

/** A question about the cloth; `twin` hangs a second gawangan with the same dots and these rows. */
export interface AskStep extends StepBase {
  readonly kind: "ask";
  readonly question: string;
  readonly options: OptionSpecification[];
  readonly twin?: { readonly rows: string[]; readonly sign?: string };
}

export type StepSpecification = PaintStep | InspectStep | CutStep | ImageStep | AskStep;

export interface Specification {
  readonly domain: MemberSpecification[];
  readonly codomain: MemberSpecification[];
  readonly steps: StepSpecification[];
  /** Wax for the whole level: every dot uses one. */
  readonly wax: number;
  /** How often the canting may be lifted (a dot scraped off). */
  readonly lifts: number;
  /** Mistakes the level forgives; the level is lost when they are used up. */
  readonly chances: number;
  /** Most faults (lifts + 2 per mistake) for three and for two stars (default `[0, 2]`). */
  readonly stars?: [number, number];
}
