import { fromPairs, map, zip } from "lodash-es";
import { match } from "ts-pattern";
import { add, addInverse, allResults, finite, le, lt, mul, mulInverse, oneOf, parseEl, same, showEl, showRaw, zeroOf, type El, type Sys } from "./numbers";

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
  | "commAdd" | "commMul" | "assocAdd" | "assocMul" | "dist" | "idAdd" | "idMul" | "invAdd" | "invMul"
  | "wdAdd" | "wdMul" | "ordAdd" | "ordMul" | "total" | "anyOne" | "anyOrder" | "noMax" | "sumMax"
  | "sqrtNext" | "segment";

/** The witness slots of each law; none: only a reason can settle it. */
export const SLOT_KEYS: Record<LawKey, string[]> = {
  commAdd: ["a", "b"], commMul: ["a", "b"], assocAdd: ["a", "b", "c"], assocMul: ["a", "b", "c"], dist: ["a", "b", "c"],
  idAdd: ["a"], idMul: ["a"], invAdd: ["a"], invMul: ["a"], wdAdd: ["a", "a2", "b"], wdMul: ["a", "a2", "b"],
  ordAdd: ["a", "b", "c"], ordMul: ["a", "b", "c"], total: [], anyOne: [], anyOrder: [], noMax: [], sumMax: [],
  sqrtNext: ["q"], segment: ["r"],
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
  readonly vals: Record<string, string>;
  /** Both sides agree (equal, or in order); the premise and the second check hold. */
  readonly isAgreed: boolean;
  readonly isPre: boolean;
  readonly isPost: boolean;
}

/** The numbers a cut step is about (fractions as written in the level data). */
export interface CutData {
  readonly p?: string;
  readonly x?: string;
  readonly beta?: string;
}

const base = { isAgreed: true, isPre: true, isPost: true };

export function judge(system: Sys, law: LawKey, els: El[], cut: CutData = {}): Outcome {
  const [a, b, c] = els;
  const show = (element: El) => showEl(system, element);
  const vals: Record<string, string> = fromPairs(zip(SLOT_KEYS[law], map(els, (element) => showRaw(system, element))));
  const zero = zeroOf(system);
  const equal = (element: El, otherElement: El): Outcome => {
    const isAgreed = same(system, element, otherElement);
    return { ...base, status: isAgreed ? "miss" : "hit", isAgreed, vals: { ...vals, lhs: show(element), rhs: show(otherElement) } };
  };
  const ordered = (isPre: boolean, element: El, otherElement: El): Outcome => {
    const isAgreed = le(system, element, otherElement);
    const status: Outcome["status"] = match(isPre)
      .returnType<"miss" | "hit" | "unfair">()
      .when(() => !isPre, () => "unfair")
      .when(() => isAgreed, () => "miss")
      .otherwise(() => "hit");
    return { ...base, status, unfair: isPre ? undefined : "premise", isAgreed, isPre, vals: { ...vals, lhs: show(element), rhs: show(otherElement) } };
  };
  const inverse = (inv: El | null, isTimes: boolean): Outcome => ({
    ...base,
    status: inv ? "miss" : "hit",
    tail: match(inv)
      .returnType<"list" | "none" | "yes" | undefined>()
      .when(() => inv, () => "yes")
      .when(() => finite(system), () => "list")
      .otherwise(() => "none"),
    isAgreed: !!inv,
    vals: { ...vals, inv: inv ? show(inv) : "", list: `{${allResults(system, a, isTimes).join(", ")}}` },
  });
  const unfair = (why: "zero" | "class"): Outcome => ({ ...base, status: "unfair", unfair: why, vals });
  const one = oneOf(system);
  return match(law)
    .with("commAdd", () => equal(add(system, a, b), add(system, b, a)))
    .with("commMul", () => equal(mul(system, a, b), mul(system, b, a)))
    .with("assocAdd", () => equal(add(system, a, add(system, b, c)), add(system, add(system, a, b), c)))
    .with("assocMul", () => equal(mul(system, a, mul(system, b, c)), mul(system, mul(system, a, b), c)))
    .with("dist", () => equal(mul(system, a, add(system, b, c)), add(system, mul(system, a, b), mul(system, a, c))))
    .with("idAdd", () => equal(add(system, a, zero), a))
    .with("idMul", () => (one ? equal(mul(system, a, one), a) : unfair("zero")))
    .with("wdAdd", () => (same(system, a, b) ? equal(add(system, a, c), add(system, b, c)) : unfair("class")))
    .with("wdMul", () => (same(system, a, b) ? equal(mul(system, a, c), mul(system, b, c)) : unfair("class")))
    .with("ordAdd", () => ordered(le(system, a, b), add(system, a, c), add(system, b, c)))
    .with("ordMul", () => ordered(le(system, a, b) && le(system, zero, c), mul(system, a, c), mul(system, b, c)))
    .with("invAdd", () => inverse(addInverse(system, a), false))
    .with("invMul", () => (same(system, a, zero) ? unfair("zero") : inverse(mulInverse(system, a), true)))
    .with("sqrtNext", () => {
      const element = parseEl(cut.p ?? "0");
      const currentElement = mul(system, a, a);
      const isPre = lt(system, element, a);
      const isPost = currentElement[0] < 2 * currentElement[1];
      return { ...base, status: isPre && isPost ? ("hit" as const) : ("miss" as const), isPre, isPost, vals: { ...vals, p: show(element), lhs: show(currentElement) } };
    })
    .with("segment", () => {
      const [p, x, beta] = map([cut.p, cut.x, cut.beta], (t) => parseEl(t ?? "0"));
      const sum = add(system, p, a);
      const isPre = same(system, sum, x);
      const isPost = lt(system, a, beta);
      return { ...base, status: isPre && isPost ? ("hit" as const) : ("miss" as const), isPre, isPost, vals: { ...vals, p: show(p), x: show(x), beta: show(beta), lhs: show(sum) } };
    })
    .with("total", "anyOne", "anyOrder", "noMax", "sumMax", () => ({ ...base, status: "miss" as const, vals }))
    .exhaustive();
}
