import { match } from "ts-pattern";
import type { IntegerSlip } from "@/data/schema/integers-lab";
import type { ArithmetizationTwinOperation } from "@/data/schema/arithmetic-reflections-lab";
import { addSlips, balanceOf, lessOrEqualSlips, multiplySlips } from "./integer-math";
import { integerNumber } from "./arithmetization-sets";
import { nodeKey, number } from "./arithmetization-keys";

/** A rational of the chapter by one representative ⟨num, den⟩ of integers (den > 0). */
export interface ArithmetizationRationalRepresentative {
  readonly numerator: number;
  readonly denominator: number;
}

/** n_ℚ = [n_ℤ, 1_ℤ]; [a, b] + [c, d] = [ad + bc, bd]; [a, b] × [c, d] = [ac, bd]; [a, b] ≤ [c, d] iff ad ≤ bc. */
export const rationalOf = (natural: number): ArithmetizationRationalRepresentative => ({
  numerator: natural,
  denominator: 1,
});

export const rationalAdd = (
  { numerator, denominator }: ArithmetizationRationalRepresentative,
  y: ArithmetizationRationalRepresentative
): ArithmetizationRationalRepresentative => ({
  numerator: numerator * y.denominator + denominator * y.numerator,
  denominator: denominator * y.denominator,
});

export const rationalMultiply = (
  { numerator, denominator }: ArithmetizationRationalRepresentative,
  y: ArithmetizationRationalRepresentative
): ArithmetizationRationalRepresentative => ({
  numerator: numerator * y.numerator,
  denominator: denominator * y.denominator,
});

export const rationalLessOrEqual = (
  { numerator, denominator }: ArithmetizationRationalRepresentative,
  y: ArithmetizationRationalRepresentative
) => numerator * y.denominator <= denominator * y.numerator;

/** Same rational: a × d = b × c. */
export const rationalSame = (
  { numerator, denominator }: ArithmetizationRationalRepresentative,
  y: ArithmetizationRationalRepresentative
) => numerator * y.denominator === denominator * y.numerator;

/** Ulu's and Ilir's working on the same representatives (their rules read alike), and whether τ joins the answers. */
export type ArithmetizationMirrorResult =
  | { operation: "add" | "mul"; ulu: IntegerSlip; ilir: IntegerSlip; isAgreed: boolean }
  | { operation: "leq"; ulu: boolean; ilir: boolean; isAgreed: boolean };

/**
 * τ swaps the two entries of every pair in a class: it sends Ulu's class of value v to {⟨b, a⟩ | a − b = v}, which
 * is Ulu's class −v, and that is exactly the set Ilir's class v is (‖a, b‖ = ⟨b, a⟩). Checked on the sets' keys.
 */
const tauMirrorAgrees = (ulu: IntegerSlip, ilir: IntegerSlip) =>
  nodeKey(number(integerNumber(-balanceOf(ulu) + 0)), "kuratowski") ===
  nodeKey(number(integerNumber(balanceOf(ilir))), "swapped");

export function runMirror(
  operation: ArithmetizationTwinOperation,
  x: IntegerSlip,
  y: IntegerSlip
): ArithmetizationMirrorResult {
  const whenMirrorAdds = (matchedOperation: "add") => {
    const ulu = addSlips(x, y);
    const ilir = addSlips(x, y);
    return { operation: matchedOperation, ulu, ilir, isAgreed: tauMirrorAgrees(ulu, ilir) };
  };
  const whenMirrorMultiplies = (matchedOperation: "mul") => {
    const ulu = multiplySlips(x, y);
    const ilir = multiplySlips(x, y);
    return { operation: matchedOperation, ulu, ilir, isAgreed: tauMirrorAgrees(ulu, ilir) };
  };
  const whenMirrorCompares = (matchedOperation: "leq") => {
    const isUluLessOrEqual = lessOrEqualSlips(x, y);
    const isIlirLessOrEqual = lessOrEqualSlips(x, y);
    return {
      operation: matchedOperation,
      ulu: isUluLessOrEqual,
      ilir: isIlirLessOrEqual,
      isAgreed: isUluLessOrEqual === isIlirLessOrEqual,
    };
  };
  return match(operation)
    .with("add", whenMirrorAdds)
    .with("mul", whenMirrorMultiplies)
    .with("leq", whenMirrorCompares)
    .exhaustive();
}
