import { factor, writeNumber, type RationalPair } from "./rational-math";
import type { RationalWriters } from "./rational-text";
import type { blendOf } from "./use-rational-blend";

type Blend = ReturnType<typeof blendOf>;

/** Slots `{{a}}`, `{{b}}` (r), `{{c}}`, `{{d}}` (s) as factors, `{{n}}`, `{{m}}` (the result), `{{v}}` (its simplest value). */
const resultSlots = ({ firstPair, secondPair, flipped }: Blend, result: RationalPair, writers: RationalWriters) => ({
  a: factor(firstPair.numerator),
  b: factor(firstPair.denominator),
  c: factor(secondPair.numerator),
  d: factor(secondPair.denominator),
  n: writeNumber(result.numerator),
  m: writeNumber(result.denominator),
  v: writers.value(result),
  r: writers.pair(firstPair),
  s: writers.pair(secondPair),
  i: writeNumber(flipped.numerator),
  j: writeNumber(flipped.denominator),
});

/** Slots of the sum, product and difference lines of one blend. */
export function blendSlots(blend: Blend, writers: RationalWriters) {
  return {
    sum: resultSlots(blend, blend.sum, writers),
    product: resultSlots(blend, blend.product, writers),
    difference: resultSlots(blend, blend.difference, writers),
  };
}

/** Slots of the embedding lines, with i and j the chosen integers. */
export function embedSlots(blend: Blend, index: number, innerIndex: number, writers: RationalWriters) {
  const own = { i: writeNumber(index), j: writeNumber(innerIndex) };
  return {
    sum: { ...resultSlots(blend, blend.sum, writers), ...own, k: writeNumber(index + innerIndex) },
    product: { ...resultSlots(blend, blend.product, writers), ...own, k: writeNumber(index * innerIndex) },
    difference: { ...resultSlots(blend, blend.difference, writers), ...own, k: writeNumber(innerIndex - index) },
  };
}
