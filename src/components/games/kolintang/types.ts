/**
 * Data shapes for "Nada Diagonal Kolintang". Every word the player reads
 * comes from `src/data/games/himpunan-tak-terbilang.json`; code only
 * references keys.
 */

export type { Labels, ModeWords } from "./labels";

/**
 * What Rio's cards carry. "biner": an endless song of strikes (1) and rests
 * (0), an element of 𝔹^ω. "himpunan": the same row read as a set of beat
 * numbers (1 means the number belongs to the set), a subset of ℤ⁺ or ℕ.
 * "fungsi": every beat carries a positive number, a function ℤ⁺ → ℤ⁺.
 */
export type Mode = "biner" | "himpunan" | "fungsi";

/** Rio's songbook: a visible window of an endless list of endless songs. */
export interface Book {
  readonly mode: Mode;
  /** The first position: 1 for ℤ⁺ (s₁, s₂, …), 0 for ℕ (Z₀, Z₁, …). */
  readonly start: 0 | 1;
  /** Cards and beats in the visible window (the diagonal duel uses this many lanes). */
  readonly size: number;
  /** The visible beginning of each card, at least `size` values; more cards may wait below the window. */
  readonly cards: number[][];
  /** "fungsi": offer 0 among the choices (0 is not a positive integer, so it is never allowed). */
  readonly zero?: boolean;
}

interface StepBase {
  /** A fresh songbook for this duel (the counter-card starts empty). */
  readonly book?: Book;
  /** The line read when the step opens (defaults to the step's intro). */
  readonly call?: string;
}

/** Compose the counter-card lane by lane: at lane n only card n stands in the duel. */
export interface SusunStep extends StepBase {
  readonly kind: "susun";
  /** Rio lays his cards down one at a time (cards below the current lane stay face down). */
  readonly reveal?: boolean;
}

/** Nona Grace hums a ready tune; flip beats with a limited number of tokens until every card is beaten. */
export interface BalikStep extends StepBase {
  readonly kind: "balik";
  readonly from: number[];
  readonly tokens: number;
}

/** Rio names card k: which position surely tells the counter-card apart from it? */
export interface TanyaStep extends StepBase {
  readonly kind: "tanya";
  readonly cardNumber: number;
  /** Rio shows card k (far below the window) whose visible beginning copies the counter-card. */
  readonly bluff?: boolean;
}

/** Rio names a far card k and its diagonal value d: what must the counter-card hold at k? */
export interface NilaiStep extends StepBase {
  readonly kind: "nilai";
  readonly cardNumber: number;
  readonly diagonalValue: number;
}

/** Rio slips the finished counter-card into his book at position `at`; the duel restarts. */
export interface TambahStep extends StepBase {
  readonly kind: "tambah";
  readonly at: number;
}

export type Step = SusunStep | BalikStep | TanyaStep | NilaiStep | TambahStep;

export interface Specification {
  readonly book: Book;
  /** Oma Tine's patience: every mistake costs one; the level is lost at zero. */
  readonly patience: number;
  /** Highest blemish (mistakes + wasted tokens) for three and for two stars. */
  readonly stars?: [number, number];
  readonly steps: Step[];
}
