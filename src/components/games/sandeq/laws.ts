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
  status: "hit" | "miss" | "unfair";
  unfair?: Unfair;
  /** The second line of an inverse law: the partner, the clock's whole list, or "none in the boat". */
  tail?: "yes" | "list" | "none";
  /** Shown values: the slots, both sides (lhs, rhs), a partner (inv), a clock list (list), cut data (p, x, beta). */
  vals: Record<string, string>;
  /** Both sides agree (equal, or in order); the premise and the second check hold. */
  agree: boolean;
  pre: boolean;
  post: boolean;
}

/** The numbers a cut step is about (fractions as written in the level data). */
export interface CutData {
  p?: string;
  x?: string;
  beta?: string;
}

const base = { agree: true, pre: true, post: true };

export function judge(s: Sys, law: LawKey, els: El[], cut: CutData = {}): Outcome {
  const [a, b, c] = els;
  const show = (e: El) => showEl(s, e);
  const vals = fromPairs(zip(SLOT_KEYS[law], map(els, (e) => showRaw(s, e)))) as Record<string, string>;
  const z = zeroOf(s);
  const equal = (l: El, r: El): Outcome => {
    const agree = same(s, l, r);
    return { ...base, status: agree ? "miss" : "hit", agree, vals: { ...vals, lhs: show(l), rhs: show(r) } };
  };
  const ordered = (pre: boolean, l: El, r: El): Outcome => {
    const agree = le(s, l, r);
    const status: Outcome["status"] = !pre ? "unfair" : agree ? "miss" : "hit";
    return { ...base, status, unfair: pre ? undefined : "premise", agree, pre, vals: { ...vals, lhs: show(l), rhs: show(r) } };
  };
  const inverse = (inv: El | null, times: boolean): Outcome => ({
    ...base,
    status: inv ? "miss" : "hit",
    tail: inv ? "yes" : finite(s) ? "list" : "none",
    agree: !!inv,
    vals: { ...vals, inv: inv ? show(inv) : "", list: `{${allResults(s, a, times).join(", ")}}` },
  });
  const unfair = (why: "zero" | "class"): Outcome => ({ ...base, status: "unfair", unfair: why, vals });
  const one = oneOf(s);
  return match(law)
    .with("commAdd", () => equal(add(s, a, b), add(s, b, a)))
    .with("commMul", () => equal(mul(s, a, b), mul(s, b, a)))
    .with("assocAdd", () => equal(add(s, a, add(s, b, c)), add(s, add(s, a, b), c)))
    .with("assocMul", () => equal(mul(s, a, mul(s, b, c)), mul(s, mul(s, a, b), c)))
    .with("dist", () => equal(mul(s, a, add(s, b, c)), add(s, mul(s, a, b), mul(s, a, c))))
    .with("idAdd", () => equal(add(s, a, z), a))
    .with("idMul", () => (one ? equal(mul(s, a, one), a) : unfair("zero")))
    .with("wdAdd", () => (same(s, a, b) ? equal(add(s, a, c), add(s, b, c)) : unfair("class")))
    .with("wdMul", () => (same(s, a, b) ? equal(mul(s, a, c), mul(s, b, c)) : unfair("class")))
    .with("ordAdd", () => ordered(le(s, a, b), add(s, a, c), add(s, b, c)))
    .with("ordMul", () => ordered(le(s, a, b) && le(s, z, c), mul(s, a, c), mul(s, b, c)))
    .with("invAdd", () => inverse(addInverse(s, a), false))
    .with("invMul", () => (same(s, a, z) ? unfair("zero") : inverse(mulInverse(s, a), true)))
    .with("sqrtNext", () => {
      const p = parseEl(cut.p ?? "0");
      const sq = mul(s, a, a);
      const pre = lt(s, p, a);
      const post = sq[0] < 2 * sq[1];
      return { ...base, status: pre && post ? ("hit" as const) : ("miss" as const), pre, post, vals: { ...vals, p: show(p), lhs: show(sq) } };
    })
    .with("segment", () => {
      const [p, x, beta] = map([cut.p, cut.x, cut.beta], (t) => parseEl(t ?? "0"));
      const sum = add(s, p, a);
      const pre = same(s, sum, x);
      const post = lt(s, a, beta);
      return { ...base, status: pre && post ? ("hit" as const) : ("miss" as const), pre, post, vals: { ...vals, p: show(p), x: show(x), beta: show(beta), lhs: show(sum) } };
    })
    .with("total", "anyOne", "anyOrder", "noMax", "sumMax", () => ({ ...base, status: "miss" as const, vals }))
    .exhaustive();
}
