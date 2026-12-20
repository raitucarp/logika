import { map, mapValues } from "lodash-es";
import { writeInteger } from "./field-math";

/** A representative ⟨a, b⟩ of an integer [a, b]: two natural numbers, read a − b. */
export interface FieldSlip {
  readonly minuend: number;
  readonly subtrahend: number;
}

/** [a, b] + [c, d] = [a + c, b + d] and [a, b] × [c, d] = [ac + bd, ad + bc]. */
export const addSlips = ({ minuend, subtrahend }: FieldSlip, y: FieldSlip): FieldSlip => ({
  minuend: minuend + y.minuend,
  subtrahend: subtrahend + y.subtrahend,
});
export const multiplySlips = ({ minuend, subtrahend }: FieldSlip, y: FieldSlip): FieldSlip => ({
  minuend: minuend * y.minuend + subtrahend * y.subtrahend,
  subtrahend: minuend * y.subtrahend + subtrahend * y.minuend,
});
/** ⟨a, b⟩ ∼ ⟨c, d⟩ iff a + d = c + b. */
export const sameClass = ({ minuend, subtrahend }: FieldSlip, y: FieldSlip) =>
  minuend + y.subtrahend === y.minuend + subtrahend;
/** The integer a slip stands for, used only to name its class. */
export const valueOf = ({ minuend, subtrahend }: FieldSlip) => minuend - subtrahend;
/** Another representative of the same class: one more on each side. */
export const shifted = ({ minuend, subtrahend }: FieldSlip): FieldSlip => ({
  minuend: minuend + 1,
  subtrahend: subtrahend + 1,
});

/**
 * Every number the three proofs of the source need, from i = [a₁, b₁], j = [a₂, b₂], k = [a₃, b₃]:
 * the representatives themselves; j + k, i + j and i + j + k; the products of distributivity term by term;
 * a₁ + b₁ for the additive inverse; and the integer value of each class (vi, vj, vk and the two sides).
 */
export function proofNumbers([first, second, third]: FieldSlip[]) {
  const secondPlusThird = addSlips(second, third);
  const firstPlusSecond = addSlips(first, second);
  const distance = multiplySlips(first, secondPlusThird);
  const left = multiplySlips(first, second);
  const right = multiplySlips(first, third);
  return {
    a1: first.minuend,
    b1: first.subtrahend,
    a2: second.minuend,
    b2: second.subtrahend,
    a3: third.minuend,
    b3: third.subtrahend,
    sa: secondPlusThird.minuend,
    sb: secondPlusThird.subtrahend,
    pa: firstPlusSecond.minuend,
    pb: firstPlusSecond.subtrahend,
    ta: firstPlusSecond.minuend + third.minuend,
    tb: firstPlusSecond.subtrahend + third.subtrahend,
    dl: distance.minuend,
    dr: distance.subtrahend,
    x12: first.minuend * second.minuend,
    x13: first.minuend * third.minuend,
    y12: first.subtrahend * second.subtrahend,
    y13: first.subtrahend * third.subtrahend,
    u12: first.minuend * second.subtrahend,
    u13: first.minuend * third.subtrahend,
    v12: second.minuend * first.subtrahend,
    v13: third.minuend * first.subtrahend,
    ma: left.minuend,
    mb: left.subtrahend,
    na: right.minuend,
    nb: right.subtrahend,
    ab: first.minuend + first.subtrahend,
    vi: valueOf(first),
    vj: valueOf(second),
    vk: valueOf(third),
    vjk: valueOf(secondPlusThird),
    vij: valueOf(firstPlusSecond),
    vsum: valueOf(firstPlusSecond) + valueOf(third),
    vdist: valueOf(distance),
    vleft: valueOf(left),
    vright: valueOf(right),
    vneg: -valueOf(first),
  };
}

/** The same numbers as template slots, negatives with a true minus sign. */
export const proofSlots = (slips: FieldSlip[]) => mapValues(proofNumbers(slips), writeInteger);

/**
 * Both sides of each proved law as slips, to confirm the chain ends where it should: i + (j + k) and
 * (i + j) + k; i + [b, a] and [0, 0]; i × (j + k) and i × j + i × k.
 */
export function proofSides([first, second, third]: FieldSlip[]) {
  return {
    assocAdd: [addSlips(first, addSlips(second, third)), addSlips(addSlips(first, second), third)],
    invAdd: [addSlips(first, { minuend: first.subtrahend, subtrahend: first.minuend }), { a: 0, b: 0 }],
    distrib: [
      multiplySlips(first, addSlips(second, third)),
      addSlips(multiplySlips(first, second), multiplySlips(first, third)),
    ],
  };
}

const createRandomSlip = () => ({ minuend: Math.floor(Math.random() * 7), subtrahend: Math.floor(Math.random() * 7) });

/** Random representatives 0 … 6 (called from a click, never during render). */
export const randomSlips = (): FieldSlip[] => map([0, 1, 2], createRandomSlip);
