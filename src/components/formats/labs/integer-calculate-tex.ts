import { replace } from "lodash-es";
import type { IntegerOperationId, IntegerSlip, IntegerTex } from "@/data/schema/integers-lab";
import { addSlips, boxTex, embed, embedTex, lessOrEqualSlips, multiplySlips, slip } from "./integer-math";

/** The box template with raw expressions in place of the numbers, e.g. [5 + 1, 2 + 4]. */
const boxOfText = ({ box }: IntegerTex, first: string, second: string) =>
  replace(replace(box, /\{\{a\}\}/g, first), /\{\{b\}\}/g, second);

/** The slip a binary operation gives: + and × (≤ gives a verdict, not a slip). */
export const resultOf = (operation: IntegerOperationId, x: IntegerSlip, y: IntegerSlip) =>
  operation === "mul" ? multiplySlips(x, y) : addSlips(x, y);

/** [a, b] + [c, d] = [a + c, b + d] = [p, q] with the slips' numbers. */
export function addTex(tex: IntegerTex, x: IntegerSlip, y: IntegerSlip) {
  const slip = addSlips(x, y);
  return `${boxTex(tex, x)} + ${boxTex(tex, y)} = ${boxOfText(tex, `${x.masuk} + ${y.masuk}`, `${x.keluar} + ${y.keluar}`)} = ${boxTex(tex, slip)}`;
}

/** [a, b] × [c, d] = [ac + bd, ad + bc] = [p, q] with the slips' numbers. */
export function multiplyTex(tex: IntegerTex, x: IntegerSlip, y: IntegerSlip) {
  const slip = multiplySlips(x, y);
  const { masuk: first, keluar: second } = x;
  const { masuk: third, keluar: fourth } = y;
  return `${boxTex(tex, x)} \\times ${boxTex(tex, y)} = ${boxOfText(tex, `${first} \\cdot ${third} + ${second} \\cdot ${fourth}`, `${first} \\cdot ${fourth} + ${second} \\cdot ${third}`)} = ${boxTex(tex, slip)}`;
}

/** [a, b] ≤ [c, d] iff a + d ≤ b + c, with the slips' numbers. */
export function lessOrEqualTex(x: IntegerSlip, y: IntegerSlip) {
  const left = x.masuk + y.keluar;
  const right = x.keluar + y.masuk;
  return `${x.masuk} + ${y.keluar} = ${left} ${lessOrEqualSlips(x, y) ? "\\leq" : "\\not\\leq"} ${right} = ${x.keluar} + ${y.masuk}`;
}

/** The three conditions of the embedding n ↦ [n, 0], each as two lines that must agree. */
export function embedTexes(tex: IntegerTex, firstNumber: number, secondNumber: number) {
  const firstEmbedded = embedTex(tex, firstNumber);
  const secondEmbedded = embedTex(tex, secondNumber);
  const firstBox = boxTex(tex, embed(firstNumber));
  const secondBox = boxTex(tex, embed(secondNumber));
  return {
    add: [
      `${embedTex(tex, `(${firstNumber} + ${secondNumber})`)} = ${boxTex(tex, embed(firstNumber + secondNumber))}`,
      `${firstEmbedded} + ${secondEmbedded} = ${firstBox} + ${secondBox} = ${boxOfText(tex, `${firstNumber} + ${secondNumber}`, "0 + 0")} = ${boxTex(tex, slip(firstNumber + secondNumber, 0))}`,
    ],
    multiply: [
      `${embedTex(tex, `(${firstNumber} \\times ${secondNumber})`)} = ${boxTex(tex, embed(firstNumber * secondNumber))}`,
      `${firstEmbedded} \\times ${secondEmbedded} = ${firstBox} \\times ${secondBox} = ${boxOfText(tex, `${firstNumber} \\cdot ${secondNumber} + 0 \\cdot 0`, `${firstNumber} \\cdot 0 + 0 \\cdot ${secondNumber}`)} = ${boxTex(tex, slip(firstNumber * secondNumber, 0))}`,
    ],
    lessOrEqual: [
      `${firstNumber} ${firstNumber <= secondNumber ? "\\leq" : "\\not\\leq"} ${secondNumber}`,
      `${firstEmbedded} ${firstNumber <= secondNumber ? "\\leq" : "\\not\\leq"} ${secondEmbedded} \\iff ${firstNumber} + 0 ${firstNumber <= secondNumber ? "\\leq" : "\\not\\leq"} 0 + ${secondNumber}`,
    ],
  };
}
