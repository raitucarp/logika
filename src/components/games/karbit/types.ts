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
  | { kind: "daftar"; items: number[] }
  | { kind: "kelipatan"; k: number; r?: number }
  | { kind: "mulai"; k: number }
  | { kind: "semua" }
  | { kind: "kosong" }
  | { kind: "kuadrat" }
  | { kind: "prima" }
  | { kind: "bit"; bits: string };

/**
 * What a volley plays. "himpunan": cannon n fires iff n ∈ Z (the map f).
 * "pola": Kak Ros sends a pattern; fire its 1s (the set it comes from).
 * "nilai": values f(n) above the cannons; fire iff f(n) ≠ 0.
 * "parsial": a partial function to {0}; fire iff it is defined at n.
 * "pasangan": a set of pairs; fire n iff ⟨1, n⟩ is in it.
 */
export type Source =
  | { kind: "himpunan"; rule: Rule }
  | { kind: "pola"; rule: Rule }
  | { kind: "nilai"; values: number[] }
  | { kind: "parsial"; values: (number | null)[] }
  | { kind: "pasangan"; pairs: [number, number][] };

/** The diagonal volley: fire n iff row n of the list is silent at n. */
export type PlaySource = Source | { kind: "diagonal" };

export type SourceKind = PlaySource["kind"];

/** One volley along the row. */
export interface SalvoStep {
  kind: "salvo";
  source: Source;
  /** The set, pattern or function in large type on the board (Unicode). */
  label: string;
  call?: string;
  /** Rings mark the cannons that should fire (tutorial). */
  hint?: boolean;
}

export interface Option {
  /** Short answer on a plank. */
  text: string;
  correct: boolean;
  /** Why this answer is right or wrong (a toast). */
  why: string;
}

/** Wak Dolah proposes something; the player chooses a plank. */
export interface TimbangStep {
  kind: "timbang";
  /** The proposal in large type (Unicode). */
  claim: string;
  /** The question under it. */
  ask: string;
  call?: string;
  options: Option[];
}

export interface ListRow {
  rule: Rule;
  /** The row in large type while it is fired. */
  label: string;
}

/**
 * Iman's "list of all sets" (or Kak Ros' list of patterns). With `fire`
 * the player fires every row, otherwise the rows are already recorded;
 * then the player fires the flipped diagonal that no row produced.
 */
export interface DaftarStep {
  kind: "daftar";
  /** Row head template, e.g. "Z{i}" (i becomes a subscript). */
  head: string;
  /** Head of the diagonal row, e.g. "Z̄". */
  diagHead: string;
  /** The diagonal volley in large type. */
  diagLabel: string;
  rows: ListRow[];
  fire: boolean;
  call?: string;
  diagCall?: string;
}

export type Step = SalvoStep | TimbangStep | DaftarStep;

export interface Spec {
  /** Cannons in the visible row (the row goes on without end). */
  cannons: number;
  /** Number of the first cannon: 1 for ℤ⁺, 0 for ℕ. */
  start?: 0 | 1;
  /** Beats per minute of Iman's walk (slow mode walks slower). */
  bpm: number;
  /** Carbide in the drum: every mistake burns one; the level is lost at zero. */
  karbit: number;
  /** Most blemishes for three and for two stars. */
  stars: [number, number];
  steps: Step[];
}
