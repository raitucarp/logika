import type { ArithmetizationTex } from "@/data/schema/arithmetic-reflections-lab";
import { fill } from "./inverse-math-text";
import { integerNumber, rationalNumber } from "./arithmetization-sets";
import { number } from "./arithmetization-keys";
import { layerTex, numberTex } from "./arithmetization-tex";
import { rationalAdd, rationalLessOrEqual, rationalMultiply, rationalOf } from "./arithmetization-rational-math";

const lessOrEqual = (isOk: boolean) => (isOk ? "\\leq" : "\\nleq");

/** The four objects that stand for the natural n: n, n_ℤ, n_ℚ, n_ℝ (built with the ordinary pairs). */
export const zerosTex = (tex: ArithmetizationTex, natural: number) => [
  String(natural),
  layerTex(number(integerNumber(natural)), "kuratowski", tex),
  layerTex(number(rationalNumber(natural, 1)), "kuratowski", tex),
  `${fill(tex.realNameOf, { n: natural })} = ${fill(tex.realOf, { n: numberTex(rationalNumber(natural, 1), tex) })}`,
];

interface Representative {
  readonly numerator: number;
  readonly denominator: number;
}

/** The embedding n ↦ n_ℚ keeps sums, products and order: each pair of lines, computed in ℕ first, then in ℚ. */
export function embedTex(tex: ArithmetizationTex, firstNatural: number, secondNatural: number) {
  const z = (expression: number | string) => fill(tex.integerName, { n: expression });
  const rationalTex = (expression: number | string) => fill(tex.rationalName, { n: expression });
  const rationalClassTex = (first: string, second: string) => fill(tex.rationalClass, { a: first, b: second });
  const value = (representative: Representative) =>
    `${rationalClassTex(z(representative.numerator), z(representative.denominator))} = ${numberTex(rationalNumber(representative.numerator, representative.denominator), tex)}`;
  const leftSide = (symmetric: string) =>
    `${rationalTex(firstNatural)} ${symmetric} ${rationalTex(secondNatural)} = ${rationalClassTex(z(firstNatural), z(1))} ${symmetric} ${rationalClassTex(z(secondNatural), z(1))}`;
  const one = `${z(1)} \\times ${z(1)}`;
  const isOk = rationalLessOrEqual(rationalOf(firstNatural), rationalOf(secondNatural));
  return {
    add: [
      `${rationalTex(`(${firstNatural} + ${secondNatural})`)} = ${rationalTex(firstNatural + secondNatural)}`,
      `${leftSide("+")} = ${rationalClassTex(`${z(firstNatural)} \\times ${z(1)} + ${z(1)} \\times ${z(secondNatural)}`, one)} = ${value(rationalAdd(rationalOf(firstNatural), rationalOf(secondNatural)))}`,
    ],
    multiply: [
      `${rationalTex(`(${firstNatural} \\times ${secondNatural})`)} = ${rationalTex(firstNatural * secondNatural)}`,
      `${leftSide("\\times")} = ${rationalClassTex(`${z(firstNatural)} \\times ${z(secondNatural)}`, one)} = ${value(rationalMultiply(rationalOf(firstNatural), rationalOf(secondNatural)))}`,
    ],
    lessOrEqual: [
      `${firstNatural} ${lessOrEqual(firstNatural <= secondNatural)} ${secondNatural}`,
      `${rationalTex(firstNatural)} ${lessOrEqual(isOk)} ${rationalTex(secondNatural)} \\iff ${z(firstNatural)} \\times ${z(1)} ${lessOrEqual(isOk)} ${z(1)} \\times ${z(secondNatural)}`,
    ],
  };
}
