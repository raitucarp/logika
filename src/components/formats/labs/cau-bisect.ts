import { range, reduce } from "lodash-es";
import { match } from "ts-pattern";
import type { CauSasandoSet } from "@/data/schema/cauchy-lab";
import { ZERO, le, lt, mid, mul, ratOf, sub, toNum, type Rat } from "./cau-rat";

/** One row of the tuning: f(n) from above, g(n) from below, the midpoint a_n, and which tests a_n passed. */
export interface CauBisectRow {
  readonly n: number;
  readonly f: Rat;
  readonly g: Rat;
  readonly a: Rat;
  readonly gap: Rat;
  /** Every member of S is ≤ a_n, so f(n + 1) = a_n. */
  readonly isUpper: boolean;
  /** Some member of S is ≥ a_n, so g(n + 1) = a_n. */
  readonly isLower: boolean;
}

/** Every member of S is ≤ a. */
export function everyBelow(set: CauSasandoSet, a: Rat) {
  const v = ratOf(set.value);
  return match(set.kind)
    // Every x with x < 0 or x² < k lies below a exactly when a ≥ 0 and a² ≥ k.
    .with("squareBelow", () => !lt(a, ZERO) && le(v, mul(a, a)))
    .with("below", "atMost", () => le(v, a))
    .exhaustive();
}

/** Some member of S is ≥ a. */
export function someAbove(set: CauSasandoSet, a: Rat) {
  const v = ratOf(set.value);
  return match(set.kind)
    // If a < 0 or a² < k, then a itself is in S; otherwise every member is below a.
    .with("squareBelow", () => lt(a, ZERO) || lt(mul(a, a), v))
    .with("below", () => lt(a, v))
    .with("atMost", () => le(a, v))
    .exhaustive();
}

const row = (set: CauSasandoSet, n: number, f: Rat, g: Rat): CauBisectRow => {
  const a = mid(f, g);
  return { n, f, g, a, gap: sub(f, g), isUpper: everyBelow(set, a), isLower: someAbove(set, a) };
};

/** The rows 0, …, steps of the tuning of S, from f(0) = p and g(0) = q. */
export function bisect(set: CauSasandoSet, steps: number): CauBisectRow[] {
  const first = row(set, 0, ratOf(set.top), ratOf(set.bottom));
  return reduce(
    range(1, steps + 1),
    (rows, n) => {
      const prev = rows[rows.length - 1];
      return [...rows, row(set, n, prev.isUpper ? prev.a : prev.f, prev.isLower ? prev.a : prev.g)];
    },
    [first]
  );
}

/** Where S's least upper bound lies, for drawing only: √k, or r. */
export const lubNum = ({ kind, value }: CauSasandoSet) => (kind === "squareBelow" ? Math.sqrt(toNum(ratOf(value))) : toNum(ratOf(value)));

const SUBS = "₀₁₂₃₄₅₆₇₈₉";
/** n written as a subscript, e.g. 12 → ₁₂. */
export const subscript = (n: number) => String(n).replace(/\d/g, (d) => SUBS[Number(d)]);
