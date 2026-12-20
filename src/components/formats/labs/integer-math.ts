import { map, range, replace } from "lodash-es";
import { match } from "ts-pattern";
import type { IntegerSlip, IntegerTex } from "@/data/schema/integers-lab";

/** A slip ⟨masuk, keluar⟩. */
export const slip = (masuk: number, keluar: number): IntegerSlip => ({ masuk, keluar });

/** The balance a − b of a slip: an ordinary integer, used only to name, place and colour boxes. */
export const balanceOf = ({ masuk, keluar }: IntegerSlip) => masuk - keluar;

/** ⟨a, b⟩ ∼ ⟨c, d⟩ iff a + d = c + b: only additions of natural numbers, never a subtraction. */
export const sameBox = ({ masuk, keluar }: IntegerSlip, y: IntegerSlip) => masuk + y.keluar === y.masuk + keluar;

/** The simplest slip of a box: ⟨n, 0⟩ for a surplus, ⟨0, n⟩ for a shortfall. */
export const simplest = (otherSlip: IntegerSlip): IntegerSlip => {
  const balance = balanceOf(otherSlip);
  return balance >= 0 ? slip(balance, 0) : slip(0, -balance);
};

/** [a, b] + [c, d] = [a + c, b + d]. */
export const addSlips = ({ masuk, keluar }: IntegerSlip, y: IntegerSlip) => slip(masuk + y.masuk, keluar + y.keluar);

/** [a, b] × [c, d] = [ac + bd, ad + bc]. */
export const multiplySlips = ({ masuk, keluar }: IntegerSlip, y: IntegerSlip) =>
  slip(masuk * y.masuk + keluar * y.keluar, masuk * y.keluar + keluar * y.masuk);

/** [a, b] ≤ [c, d] iff a + d ≤ b + c. */
export const lessOrEqualSlips = ({ masuk, keluar }: IntegerSlip, y: IntegerSlip) =>
  masuk + y.keluar <= keluar + y.masuk;

/** n_ℤ = [n, 0]. */
export const embed = (natural: number) => slip(natural, 0);

/** Every slip of s's box inside the window 0 … size − 1 (both coordinates), from the simplest one up. */
export function boxInWindow(otherSlip: IntegerSlip, size: number) {
  const base = simplest(otherSlip);
  const createSlipInBox = (index: number) => slip(base.masuk + index, base.keluar + index);
  return map(range(Math.max(0, size - Math.max(base.masuk, base.keluar))), createSlipInBox);
}

/** The next slip of the same box, ⟨a + 1, b + 1⟩, starting again from the simplest past `max`. */
export const nextInBox = (otherSlip: IntegerSlip, max: number) =>
  Math.max(otherSlip.masuk, otherSlip.keluar) + 1 > max
    ? simplest(otherSlip)
    : slip(otherSlip.masuk + 1, otherSlip.keluar + 1);

const isIntegerBelowZero = (integer: number) => integer < 0;
const whenIntegerBelowZero = (integer: number) => `−${-integer}`;
const whenPlusAndIntegerAboveZero = (integer: number) => `+${integer}`;
const otherwisePlainInteger = (integer: number) => String(integer);

/** A number with a true minus sign; `hasPlus` writes "+" before a positive one. */
export const signed = (number: number, hasPlus = false) => {
  const checkPlusAndIntegerAboveZero = (integer: number) => hasPlus && integer > 0;
  return match(number)
    .when(isIntegerBelowZero, whenIntegerBelowZero)
    .when(checkPlusAndIntegerAboveZero, whenPlusAndIntegerAboveZero)
    .otherwise(otherwisePlainInteger);
};

/** ⟨a, b⟩ as plain text. */
export const pairText = ({ masuk, keluar }: IntegerSlip) => `⟨${masuk}, ${keluar}⟩`;

/** The box of a slip as plain text, named by its simplest slip: [a, b]. */
export const boxText = (integerSlip: IntegerSlip) => {
  const simplestSlip = simplest(integerSlip);
  return `[${simplestSlip.masuk}, ${simplestSlip.keluar}]`;
};

/** Fills `{{a}}` and `{{b}}` of a KaTeX template with a slip's numbers. */
export const texOf = (template: string, { masuk, keluar }: IntegerSlip) =>
  replace(replace(template, /\{\{a\}\}/g, String(masuk)), /\{\{b\}\}/g, String(keluar));

export const boxTex = ({ box }: IntegerTex, slip: IntegerSlip) => texOf(box, slip);
export const embedTex = ({ embed }: IntegerTex, natural: number | string) =>
  replace(embed, /\{\{n\}\}/g, String(natural));

/** The check of ⟨a, b⟩ ∼ ⟨c, d⟩ with the slips' numbers: a + d = … = c + b (or ≠). */
export function checkTex(x: IntegerSlip, y: IntegerSlip) {
  const left = x.masuk + y.keluar;
  const right = y.masuk + x.keluar;
  return `${x.masuk} + ${y.keluar} = ${left} ${left === right ? "=" : "\\neq"} ${right} = ${y.masuk} + ${x.keluar}`;
}

/**
 * Transitivity with numbers, as in the proof: from a + d = c + b and c + n = m + d, add both sides,
 * (a + d) + (c + n) = (c + b) + (m + d), then take c + d away from both sides: a + n = m + b.
 */
export function transitiveTex(x: IntegerSlip, y: IntegerSlip, z: IntegerSlip) {
  const { masuk: first, keluar: second } = x;
  const { masuk: third, keluar: fourth } = y;
  const { masuk: fifth, keluar: sixth } = z;
  const total = first + fourth + third + sixth;
  return [
    `(${first} + ${fourth}) + (${third} + ${sixth}) = ${total} = (${third} + ${second}) + (${fifth} + ${fourth})`,
    `${first} + ${sixth} = ${total - third - fourth} = ${fifth} + ${second}`,
  ];
}
