import { replace } from "lodash-es";
import type { IntOpId, IntSlip, IntTex } from "@/data/schema/integers-lab";
import { addSlips, boxTex, embed, embedTex, leqSlips, mulSlips, slip } from "./int-math";

/** The box template with raw expressions in place of the numbers, e.g. [5 + 1, 2 + 4]. */
const boxOfText = (tex: IntTex, a: string, b: string) => replace(replace(tex.box, /\{\{a\}\}/g, a), /\{\{b\}\}/g, b);

/** The slip a binary operation gives: + and × (≤ gives a verdict, not a slip). */
export const resultOf = (op: IntOpId, x: IntSlip, y: IntSlip) => (op === "mul" ? mulSlips(x, y) : addSlips(x, y));

/** [a, b] + [c, d] = [a + c, b + d] = [p, q] with the slips' numbers. */
export function addTex(tex: IntTex, x: IntSlip, y: IntSlip) {
  const r = addSlips(x, y);
  return `${boxTex(tex, x)} + ${boxTex(tex, y)} = ${boxOfText(tex, `${x.masuk} + ${y.masuk}`, `${x.keluar} + ${y.keluar}`)} = ${boxTex(tex, r)}`;
}

/** [a, b] × [c, d] = [ac + bd, ad + bc] = [p, q] with the slips' numbers. */
export function mulTex(tex: IntTex, x: IntSlip, y: IntSlip) {
  const r = mulSlips(x, y);
  const { masuk: a, keluar: b } = x;
  const { masuk: c, keluar: d } = y;
  return `${boxTex(tex, x)} \\times ${boxTex(tex, y)} = ${boxOfText(tex, `${a} \\cdot ${c} + ${b} \\cdot ${d}`, `${a} \\cdot ${d} + ${b} \\cdot ${c}`)} = ${boxTex(tex, r)}`;
}

/** [a, b] ≤ [c, d] iff a + d ≤ b + c, with the slips' numbers. */
export function leqTex(x: IntSlip, y: IntSlip) {
  const left = x.masuk + y.keluar;
  const right = x.keluar + y.masuk;
  return `${x.masuk} + ${y.keluar} = ${left} ${leqSlips(x, y) ? "\\leq" : "\\not\\leq"} ${right} = ${x.keluar} + ${y.masuk}`;
}

/** The three conditions of the embedding n ↦ [n, 0], each as two lines that must agree. */
export function embedTexes(tex: IntTex, m: number, n: number) {
  const zm = embedTex(tex, m);
  const zn = embedTex(tex, n);
  const bm = boxTex(tex, embed(m));
  const bn = boxTex(tex, embed(n));
  return {
    add: [
      `${embedTex(tex, `(${m} + ${n})`)} = ${boxTex(tex, embed(m + n))}`,
      `${zm} + ${zn} = ${bm} + ${bn} = ${boxOfText(tex, `${m} + ${n}`, "0 + 0")} = ${boxTex(tex, slip(m + n, 0))}`,
    ],
    mul: [
      `${embedTex(tex, `(${m} \\times ${n})`)} = ${boxTex(tex, embed(m * n))}`,
      `${zm} \\times ${zn} = ${bm} \\times ${bn} = ${boxOfText(tex, `${m} \\cdot ${n} + 0 \\cdot 0`, `${m} \\cdot 0 + 0 \\cdot ${n}`)} = ${boxTex(tex, slip(m * n, 0))}`,
    ],
    leq: [
      `${m} ${m <= n ? "\\leq" : "\\not\\leq"} ${n}`,
      `${zm} ${m <= n ? "\\leq" : "\\not\\leq"} ${zn} \\iff ${m} + 0 ${m <= n ? "\\leq" : "\\not\\leq"} 0 + ${n}`,
    ],
  };
}
