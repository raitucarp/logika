import { map, range, replace } from "lodash-es";
import type { IntSlip, IntTex } from "@/data/schema/integers-lab";

/** A slip ⟨masuk, keluar⟩. */
export const slip = (masuk: number, keluar: number): IntSlip => ({ masuk, keluar });

/** The balance a − b of a slip: an ordinary integer, used only to name, place and colour boxes. */
export const balanceOf = (s: IntSlip) => s.masuk - s.keluar;

/** ⟨a, b⟩ ∼ ⟨c, d⟩ iff a + d = c + b: only additions of natural numbers, never a subtraction. */
export const sameBox = (x: IntSlip, y: IntSlip) => x.masuk + y.keluar === y.masuk + x.keluar;

/** The simplest slip of a box: ⟨n, 0⟩ for a surplus, ⟨0, n⟩ for a shortfall. */
export const simplest = (s: IntSlip): IntSlip => {
  const d = balanceOf(s);
  return d >= 0 ? slip(d, 0) : slip(0, -d);
};

/** [a, b] + [c, d] = [a + c, b + d]. */
export const addSlips = (x: IntSlip, y: IntSlip) => slip(x.masuk + y.masuk, x.keluar + y.keluar);

/** [a, b] × [c, d] = [ac + bd, ad + bc]. */
export const mulSlips = (x: IntSlip, y: IntSlip) =>
  slip(x.masuk * y.masuk + x.keluar * y.keluar, x.masuk * y.keluar + x.keluar * y.masuk);

/** [a, b] ≤ [c, d] iff a + d ≤ b + c. */
export const leqSlips = (x: IntSlip, y: IntSlip) => x.masuk + y.keluar <= x.keluar + y.masuk;

/** n_ℤ = [n, 0]. */
export const embed = (n: number) => slip(n, 0);

/** Every slip of s's box inside the window 0 … size − 1 (both coordinates), from the simplest one up. */
export function boxInWindow(s: IntSlip, size: number) {
  const base = simplest(s);
  return map(range(Math.max(0, size - Math.max(base.masuk, base.keluar))), (k) => slip(base.masuk + k, base.keluar + k));
}

/** The next slip of the same box, ⟨a + 1, b + 1⟩, starting again from the simplest past `max`. */
export const nextInBox = (s: IntSlip, max: number) =>
  Math.max(s.masuk, s.keluar) + 1 > max ? simplest(s) : slip(s.masuk + 1, s.keluar + 1);

/** A number with a true minus sign; `plus` writes "+" before a positive one. */
export const signed = (v: number, plus = false) => (v < 0 ? `−${-v}` : plus && v > 0 ? `+${v}` : String(v));

/** ⟨a, b⟩ as plain text. */
export const pairText = (s: IntSlip) => `⟨${s.masuk}, ${s.keluar}⟩`;

/** The box of a slip as plain text, named by its simplest slip: [a, b]. */
export const boxText = (s: IntSlip) => {
  const b = simplest(s);
  return `[${b.masuk}, ${b.keluar}]`;
};

/** Fills `{{a}}` and `{{b}}` of a KaTeX template with a slip's numbers. */
export const texOf = (template: string, s: IntSlip) => replace(replace(template, /\{\{a\}\}/g, String(s.masuk)), /\{\{b\}\}/g, String(s.keluar));

export const boxTex = (tex: IntTex, s: IntSlip) => texOf(tex.box, s);
export const embedTex = (tex: IntTex, n: number | string) => replace(tex.embed, /\{\{n\}\}/g, String(n));

/** The check of ⟨a, b⟩ ∼ ⟨c, d⟩ with the slips' numbers: a + d = … = c + b (or ≠). */
export function checkTex(x: IntSlip, y: IntSlip) {
  const left = x.masuk + y.keluar;
  const right = y.masuk + x.keluar;
  return `${x.masuk} + ${y.keluar} = ${left} ${left === right ? "=" : "\\neq"} ${right} = ${y.masuk} + ${x.keluar}`;
}

/**
 * Transitivity with numbers, as in the proof: from a + d = c + b and c + n = m + d, add both sides,
 * (a + d) + (c + n) = (c + b) + (m + d), then take c + d away from both sides: a + n = m + b.
 */
export function transTex(x: IntSlip, y: IntSlip, z: IntSlip) {
  const { masuk: a, keluar: b } = x;
  const { masuk: c, keluar: d } = y;
  const { masuk: m, keluar: n } = z;
  const total = a + d + c + n;
  return [
    `(${a} + ${d}) + (${c} + ${n}) = ${total} = (${c} + ${b}) + (${m} + ${d})`,
    `${a} + ${n} = ${total - c - d} = ${m} + ${b}`,
  ];
}
