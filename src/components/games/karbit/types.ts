/**
 * Data shapes for "Meriam Karbit Kapuas". Every word the player reads comes
 * from `src/data/games/reduksi.json`; code only references keys.
 */

export type { Labels, SourceWords } from "./labels";

/**
 * Which positions a set (or a pattern) holds, for any n the player asks:
 * a finite list, the multiples n ≡ r (mod k), everything from k on, all,
 * none, the squares, the primes, or explicit bits by place in the row
 * (repeating when shorter than the row).
 */
export type Rule =
  | { readonly kind: "daftar"; readonly items: number[] }
  | { readonly kind: "kelipatan"; readonly divisor: number; readonly remainder?: number }
  | { readonly kind: "mulai"; readonly lowerBound: number }
  | { readonly kind: "semua" }
  | { readonly kind: "kosong" }
  | { readonly kind: "kuadrat" }
  | { readonly kind: "prima" }
  | { readonly kind: "bit"; readonly bits: string };

/**
 * What a volley plays. "himpunan": cannon n fires iff n ∈ Z (the map f).
 * "pola": Kak Ros sends a pattern; fire its 1s (the set it comes from).
 * "nilai": values f(n) above the cannons; fire iff f(n) ≠ 0.
 * "parsial": a partial function to {0}; fire iff it is defined at n.
 * "pasangan": a set of pairs; fire n iff ⟨1, n⟩ is in it.
 */
export type Source =
  | { readonly kind: "himpunan"; readonly rule: Rule }
  | { readonly kind: "pola"; readonly rule: Rule }
  | { readonly kind: "nilai"; readonly values: number[] }
  | { readonly kind: "parsial"; readonly values: (number | null)[] }
  | { readonly kind: "pasangan"; readonly pairs: [number, number][] };

/** The diagonal volley: fire n iff row n of the list is silent at n. */
export type PlaySource = Source | { readonly kind: "diagonal" };

export type SourceKind = PlaySource["kind"];

/** One volley along the row. */
export interface SalvoStep {
  readonly kind: "salvo";
  readonly source: Source;
  /** The set, pattern or function in large type on the board (Unicode). */
  readonly label: string;
  readonly call?: string;
  /** Rings mark the cannons that should fire (tutorial). */
  readonly hint?: boolean;
}

export interface Option {
  /** Short answer on a plank. */
  readonly text: string;
  readonly correct: boolean;
  /** Why this answer is right or wrong (a toast). */
  readonly why: string;
}

/** Wak Dolah proposes something; the player chooses a plank. */
export interface TimbangStep {
  readonly kind: "timbang";
  /** The proposal in large type (Unicode). */
  readonly claim: string;
  /** The question under it. */
  readonly ask: string;
  readonly call?: string;
  readonly options: Option[];
}

export interface ListRow {
  readonly rule: Rule;
  /** The row in large type while it is fired. */
  readonly label: string;
}

/**
 * Iman's "list of all sets" (or Kak Ros' list of patterns). With `fire`
 * the player fires every row, otherwise the rows are already recorded;
 * then the player fires the flipped diagonal that no row produced.
 */
export interface DaftarStep {
  readonly kind: "daftar";
  /** Row head template, e.g. "Z{i}" (i becomes a subscript). */
  readonly head: string;
  /** Head of the diagonal row, e.g. "Z̄". */
  readonly diagonalHead: string;
  /** The diagonal volley in large type. */
  readonly diagonalLabel: string;
  readonly rows: ListRow[];
  readonly fire: boolean;
  readonly call?: string;
  readonly diagonalCall?: string;
}

export type Step = SalvoStep | TimbangStep | DaftarStep;

export interface Specification {
  /** Cannons in the visible row (the row goes on without end). */
  readonly cannons: number;
  /** Number of the first cannon: 1 for ℤ⁺, 0 for ℕ. */
  readonly start?: 0 | 1;
  /** Beats per minute of Iman's walk (slow mode walks slower). */
  readonly beatsPerMinute: number;
  /** Carbide in the drum: every mistake burns one; the level is lost at zero. */
  readonly karbit: number;
  /** Most blemishes for three and for two stars. */
  readonly stars: [number, number];
  readonly steps: Step[];
}
