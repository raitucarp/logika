/**
 * Data shapes for "Daftar Undangan Palang Pintu". Every word the player
 * reads comes from `src/data/games/teorema-cantor.json`; code only
 * references keys. Houses are indices 0 … n − 1 (shown by their tags);
 * g(x) is the guest list house x writes, a group of houses.
 */

export type { Labels, ClueWords } from "./labels";

/** Who speaks a clue. */
export type Who = "babe" | "romlah" | "jali" | "warga";

/**
 * A clue about the guest lists. "undang": y is (or is not) on g(x).
 * "daftar": the whole list g(x). "jumlah": g(x) holds k houses. "sama":
 * g(x) = g(y). "jika": if (a on its own list) is va, then (b on its own
 * list) is vb. "satu": exactly one of a, b is on its own list. "diri":
 * exactly k houses are on their own lists.
 */
export type Clue =
  | { kind: "undang"; x: number; y: number; v: boolean }
  | { kind: "daftar"; x: number }
  | { kind: "jumlah"; x: number; k: number }
  | { kind: "sama"; x: number; y: number }
  | { kind: "jika"; a: number; va: boolean; b: number; vb: boolean }
  | { kind: "satu"; a: number; b: number }
  | { kind: "diri"; k: number };

/** A clue card on the board: spoken by someone, open from the start or sealed (opening it costs). */
export type ClueCard = Clue & { who: Who; sealed?: boolean };

interface StepBase {
  /** The line read when the step opens (defaults to the step's intro). */
  call?: string;
}

/** Decide house by house: on its own list (the diagonal) or in Ā, the list nobody holds. */
export interface TebakStep extends StepBase {
  kind: "tebak";
  clues?: ClueCard[];
}

/** Mpok Romlah claims house x holds Ā; the player shows where the two lists surely differ. */
export interface TudingStep extends StepBase {
  kind: "tuding";
  /** The house claimed (an index, or −1 for a far house named by `far`). */
  x: number;
  /** A far house of the endless kampung, e.g. "1000". */
  far?: string;
}

/** Edit g(x) freely and try to make it equal to Ā. */
export interface CobaStep extends StepBase {
  kind: "coba";
  x: number;
}

/** Every house invites only itself: write x on g(x) for every house. */
export interface DiriStep extends StepBase {
  kind: "diri";
}

/** All 2ⁿ possible lists lie on the table: hand each house its list, then find Ā among the unheld. */
export interface HitungStep extends StepBase {
  kind: "hitung";
}

/** Mpok Romlah gives every possible list a house (`give[i]` for the i-th list); trap her with D and g(D). */
export interface JebakStep extends StepBase {
  kind: "jebak";
  give: number[];
}

/** A riddle with answer plaques (texts in the JSON). */
export interface PilihStep extends StepBase {
  kind: "pilih";
  sign: string;
  options: string[];
  answer: number;
  /** Why each option is right or wrong. */
  why: string[];
}

export type Step = TebakStep | TudingStep | CobaStep | DiriStep | HitungStep | JebakStep | PilihStep;

export interface Spec {
  /** One short tag per house (a letter or a number), shown on the board. */
  tags: string[];
  /** The guest lists: `lists[x]` holds the houses on g(x). */
  lists: number[][];
  /** Lists visible from the start. */
  open?: number[];
  /** The kampung goes on without end (rows and columns trail off). */
  endless?: boolean;
  /** Babe Sanip's trust: every mistake costs one; the level is lost at zero. */
  trust: number;
  /** Highest blemish for three and for two stars. */
  stars?: [number, number];
  steps: Step[];
}
