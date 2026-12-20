/**
 * The inspection checklist. The eight laws of a commutative ring, the two
 * order laws of an ordered ring (with the total order they need), the
 * multiplicative inverse of an ordered field, whether an operation is well
 * defined on classes, and the steps of the proofs that √2 and α + β are cuts.
 * `judge` tests one case exactly: does it break the law ("hit"), keep it
 * ("miss"), or is it no fair test at all ("unfair": a premise fails, 0 asks
 * for an inverse, or a and a′ are not the same number)? For the two cut
 * steps a "hit" means the asked member was found.
 */
export type LawKey =
  | "commAdd"
  | "commMul"
  | "assocAdd"
  | "assocMul"
  | "dist"
  | "idAdd"
  | "idMul"
  | "invAdd"
  | "invMul"
  | "wdAdd"
  | "wdMul"
  | "ordAdd"
  | "ordMul"
  | "total"
  | "anyOne"
  | "anyOrder"
  | "noMax"
  | "sumMax"
  | "sqrtNext"
  | "segment";

/** The witness slots of each law; none: only a reason can settle it. */
export const SLOT_KEYS: Record<LawKey, string[]> = {
  commAdd: ["a", "b"],
  commMul: ["a", "b"],
  assocAdd: ["a", "b", "c"],
  assocMul: ["a", "b", "c"],
  dist: ["a", "b", "c"],
  idAdd: ["a"],
  idMul: ["a"],
  invAdd: ["a"],
  invMul: ["a"],
  wdAdd: ["a", "a2", "b"],
  wdMul: ["a", "a2", "b"],
  ordAdd: ["a", "b", "c"],
  ordMul: ["a", "b", "c"],
  total: [],
  anyOne: [],
  anyOrder: [],
  noMax: [],
  sumMax: [],
  sqrtNext: ["q"],
  segment: ["r"],
};

/** A found witness proves something exists here (✓), instead of breaking the law (✗). */
export const isConstructive = (law: LawKey) => law === "sqrtNext" || law === "segment";

export type Unfair = "premise" | "zero" | "class";

export interface Outcome {
  readonly status: "hit" | "miss" | "unfair";
  readonly unfair?: Unfair;
  /** The second line of an inverse law: the partner, the clock's whole list, or "none in the boat". */
  readonly tail?: "yes" | "list" | "none";
  /** Shown values: the slots, both sides (lhs, rhs), a partner (inv), a clock list (list), cut data (p, x, beta). */
  readonly shownValues: Record<string, string>;
  /** Both sides agree (equal, or in order); the premise and the second check hold. */
  readonly isAgreed: boolean;
  readonly isPre: boolean;
  readonly isPost: boolean;
}

/** The numbers a cut step is about (fractions as written in the level data). */
export interface CutData {
  readonly cutPoint?: string;
  readonly x?: string;
  readonly beta?: string;
}
