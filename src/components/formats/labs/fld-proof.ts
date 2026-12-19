import { map, mapValues } from "lodash-es";
import { writeInt } from "./fld-math";

/** A representative ⟨a, b⟩ of an integer [a, b]: two natural numbers, read a − b. */
export interface FldSlip {
  readonly a: number;
  readonly b: number;
}

/** [a, b] + [c, d] = [a + c, b + d] and [a, b] × [c, d] = [ac + bd, ad + bc]. */
export const addSlips = ({ a, b }: FldSlip, y: FldSlip): FldSlip => ({ a: a + y.a, b: b + y.b });
export const mulSlips = ({ a, b }: FldSlip, y: FldSlip): FldSlip => ({ a: a * y.a + b * y.b, b: a * y.b + b * y.a });
/** ⟨a, b⟩ ∼ ⟨c, d⟩ iff a + d = c + b. */
export const sameClass = ({ a, b }: FldSlip, y: FldSlip) => a + y.b === y.a + b;
/** The integer a slip stands for, used only to name its class. */
export const valueOf = ({ a, b }: FldSlip) => a - b;
/** Another representative of the same class: one more on each side. */
export const shifted = ({ a, b }: FldSlip): FldSlip => ({ a: a + 1, b: b + 1 });

/**
 * Every number the three proofs of the source need, from i = [a₁, b₁], j = [a₂, b₂], k = [a₃, b₃]:
 * the representatives themselves; j + k, i + j and i + j + k; the products of distributivity term by term;
 * a₁ + b₁ for the additive inverse; and the integer value of each class (vi, vj, vk and the two sides).
 */
export function proofNumbers([i, j, k]: FldSlip[]) {
  const jk = addSlips(j, k);
  const ij = addSlips(i, j);
  const dist = mulSlips(i, jk);
  const left = mulSlips(i, j);
  const right = mulSlips(i, k);
  return {
    a1: i.a, b1: i.b, a2: j.a, b2: j.b, a3: k.a, b3: k.b,
    sa: jk.a, sb: jk.b, pa: ij.a, pb: ij.b, ta: ij.a + k.a, tb: ij.b + k.b,
    dl: dist.a, dr: dist.b,
    x12: i.a * j.a, x13: i.a * k.a, y12: i.b * j.b, y13: i.b * k.b,
    u12: i.a * j.b, u13: i.a * k.b, v12: j.a * i.b, v13: k.a * i.b,
    ma: left.a, mb: left.b, na: right.a, nb: right.b,
    ab: i.a + i.b,
    vi: valueOf(i), vj: valueOf(j), vk: valueOf(k),
    vjk: valueOf(jk), vij: valueOf(ij), vsum: valueOf(ij) + valueOf(k),
    vdist: valueOf(dist), vleft: valueOf(left), vright: valueOf(right), vneg: -valueOf(i),
  };
}

/** The same numbers as template slots, negatives with a true minus sign. */
export const proofSlots = (slips: FldSlip[]) => mapValues(proofNumbers(slips), writeInt);

/**
 * Both sides of each proved law as slips, to confirm the chain ends where it should: i + (j + k) and
 * (i + j) + k; i + [b, a] and [0, 0]; i × (j + k) and i × j + i × k.
 */
export function proofSides([i, j, k]: FldSlip[]) {
  return {
    assocAdd: [addSlips(i, addSlips(j, k)), addSlips(addSlips(i, j), k)],
    invAdd: [addSlips(i, { a: i.b, b: i.a }), { a: 0, b: 0 }],
    distrib: [mulSlips(i, addSlips(j, k)), addSlips(mulSlips(i, j), mulSlips(i, k))],
  };
}

/** Random representatives 0 … 6 (called from a click, never during render). */
export const randomSlips = (): FldSlip[] => map([0, 1, 2], () => ({ a: Math.floor(Math.random() * 7), b: Math.floor(Math.random() * 7) }));
