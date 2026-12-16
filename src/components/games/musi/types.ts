/**
 * Data shapes for "Kedai Tepian Musi". Every word the player reads comes from
 * `src/data/games/renungan-aritmetisasi.json`; code only references keys.
 */

export type { Labels } from "./labels";

/** The two banks of the Musi, each with its own builder. */
export type BankId = "ilir" | "ulu";

/**
 * How a bank builds its numbers. "slip": integers as classes [a, b] of pairs
 * of naturals (a in, b out, value a − b). "slipAlt": the same, but its pairs
 * are the rival pairs {{b}, {a, b}}. "signed": the naturals themselves plus
 * new negatives (so ℕ sits inside). "frac": rationals as classes [p, q] of
 * pairs of integers (value p/q). "lowest": each rational in lowest terms.
 * "cut": a real as the set of fractions below it. "decimal": a real as its
 * decimal expansion.
 */
export type Build = "slip" | "slipAlt" | "signed" | "frac" | "lowest" | "cut" | "decimal";

/** A bank's own record of its number: [a, b] for slips, [p, q] for "frac", the value [n, d] otherwise. */
export type Rep = readonly [number, number];

export interface BankSpec {
  build: Build;
  /** Most the raft can carry: a + b for slips, the larger of |p| and q for "frac". */
  cap?: number;
  /** The record the raft starts with (it must name the level's start value). */
  start?: [number, number];
}

/** A lever of the shared panel: `sign` is its plaque text, `why` the counterpart told on its first use. */
export type MoveSpec = { sign: string; why: string } & (
  | { op: "add" | "mul"; by: [number, number] }
  | { op: "neg" | "ringkas" }
  | { op: "pempek"; n: number }
);

/**
 * A stop of the route: reach the value ("eq"), get to at most or at least it
 * ("le", "ge"), or claim the highest mark of 10^-exp below the level's real
 * ("best"). `ilir`/`ulu`: the record each bank's sign shows (default: its own
 * plainest record).
 */
export type Stop =
  | { kind: "eq" | "le" | "ge"; value: [number, number]; ilir?: [number, number]; ulu?: [number, number]; say?: string }
  | { kind: "best"; exp: number; say?: string };

/** A closing question at the kedai; `answer` is the index of the right option. */
export interface Ask {
  q: string;
  /** Short form of the question for the in-world plaque (clicking it repeats `q`). */
  sign: string;
  options: string[];
  answer: number;
  /** Said when right. */
  win: string;
  /** Said when wrong (why the right option is right). */
  why: string;
  /** Play the identity check 0 = [0, 0] at both rafts when answered. */
  zero?: boolean;
}

export interface Spec {
  /** Start value of both banks. */
  start: [number, number];
  ilir: BankSpec;
  ulu: BankSpec;
  moves: MoveSpec[];
  /** "verify": the number-only view unlocks once every lever (not "ringkas") was used in the built view; "open": from the start. */
  forget?: "verify" | "open";
  /** The real both banks hold (its square, e.g. 2 for √2), for "cut"/"decimal" banks. */
  square?: number;
  /** Show each raft's sample pair as a set (the rival pairs). */
  showSets?: boolean;
  stops: Stop[];
  /** Fewest moves for the whole route (checked by the scratch solver). */
  par: number;
  /** Desyncs and wrong answers allowed before Pak Kemas closes the kedai. */
  patience: number;
  /** Extra moves forgiven before stars drop. */
  slack?: number;
  asks?: Ask[];
  say?: string;
}
