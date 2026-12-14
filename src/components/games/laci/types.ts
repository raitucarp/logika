/**
 * Data shapes for "Laci Kode Gang Pinggir". Every word the player reads
 * comes from `src/data/games/fungsi-pemasangan.json`; code only references keys.
 */

export type { Labels, RuleWords } from "./labels";

/**
 * How items are coded in a level. "bebas": pairs go in any empty drawer
 * (the player invents the code). "zigzag": pairs ⟨n, m⟩ go in drawer
 * g(n, m). "pecahan": a fraction p/q goes where its lowest terms ⟨p, q⟩
 * go. "biner": strings of 0s and 1s by length, then dictionary order.
 * "tripel": ⟨n, m, k⟩ goes in drawer g(g(n, m), k).
 */
export type Scheme = "bebas" | "zigzag" | "pecahan" | "biner" | "tripel";

/** Candidate rules Mei tries: n + m, n × m, 2ⁿ × 3ᵐ and Engkong's zig-zag. */
export type RuleKey = "jumlah" | "kali" | "duatiga" | "zigzag";

/** The counter tray: pairs (rows n, columns m), fractions (numerator, denominator) or strings by length. */
export interface TraySpec {
  kind: "pasangan" | "pecahan" | "biner";
  /** Rows: n, numerators, or lengths 0 … rows − 1. */
  rows: number;
  /** Columns (ignored for strings: a row of length ℓ has 2^ℓ cells). */
  cols: number;
  /** Cells show their codes from the start (a lookup table). */
  known?: boolean;
}

/** A delivery: items arrive one at a time and each must be put in a drawer. */
export interface TataStep {
  kind: "tata";
  items: string[];
  call?: string;
}

/** An order from Bu Darmi: an item (open its drawer) or a code (pick its item on the tray). */
export interface PesanStep {
  kind: "pesan";
  ask?: string;
  code?: number;
  call?: string;
}

/** A candidate rule to test: send pairs through it until two share a drawer, or declare it safe. */
export interface UjiStep {
  kind: "uji";
  rule: RuleKey;
  /** Sends that are free of blemish. */
  par: number;
  call?: string;
}

export type Step = TataStep | PesanStep | UjiStep;

export interface Spec {
  scheme: Scheme;
  /** Bu Darmi's trust: every mistake costs one; the level is lost at zero. */
  trust: number;
  /** Seconds an order may take before Bu Darmi grows impatient (a blemish). */
  patience: number;
  tray?: TraySpec;
  /** "zigzag": every drawer shows its zig-zag pair; "tutup": drawers stay closed until opened right. */
  rack?: "kosong" | "zigzag" | "tutup";
  /** Drawers 0 … prefill − 1 start filled by the zig-zag rule. */
  prefill?: number;
  /** Light up the short diagonal of the pair being placed. */
  hint?: boolean;
  /** Line under a delivery on the desk (defaults to the scheme's line). */
  tataHint?: string;
  steps: Step[];
}
