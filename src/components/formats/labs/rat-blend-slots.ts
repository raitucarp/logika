import { factor, writeNum, type RatPair } from "./rat-math";
import type { RatWriters } from "./rat-text";
import type { blendOf } from "./use-rat-blend";

type Blend = ReturnType<typeof blendOf>;

/** Slots `{{a}}`, `{{b}}` (r), `{{c}}`, `{{d}}` (s) as factors, `{{n}}`, `{{m}}` (the result), `{{v}}` (its simplest value). */
const resultSlots = (b: Blend, res: RatPair, w: RatWriters) => ({
  a: factor(b.r.a),
  b: factor(b.r.b),
  c: factor(b.s.a),
  d: factor(b.s.b),
  n: writeNum(res.a),
  m: writeNum(res.b),
  v: w.value(res),
  r: w.pair(b.r),
  s: w.pair(b.s),
  i: writeNum(b.flipped.a),
  j: writeNum(b.flipped.b),
});

/** Slots of the sum, product and difference lines of one blend. */
export function blendSlots(b: Blend, w: RatWriters) {
  return {
    sum: resultSlots(b, b.sum, w),
    product: resultSlots(b, b.product, w),
    diff: resultSlots(b, b.diff, w),
  };
}

/** Slots of the embedding lines, with i and j the chosen integers. */
export function embedSlots(b: Blend, i: number, j: number, w: RatWriters) {
  const own = { i: writeNum(i), j: writeNum(j) };
  return {
    sum: { ...resultSlots(b, b.sum, w), ...own, k: writeNum(i + j) },
    product: { ...resultSlots(b, b.product, w), ...own, k: writeNum(i * j) },
    diff: { ...resultSlots(b, b.diff, w), ...own, k: writeNum(j - i) },
  };
}
