import { match } from "ts-pattern";
import type { IntegerSlip } from "@/data/schema/integers-lab";
import type { ArithmetizationTwinOperation } from "@/data/schema/arithmetic-reflections-lab";
import { addSlips, lessOrEqualSlips, multiplySlips, slip } from "./integer-math";
import { constant } from "lodash-es";

/**
 * Rival constructions of ℤ. Tukang Ulu builds an integer as a class [a, b] of ordinary pairs of naturals (the
 * chapter's way; computed here through one representative ⟨a, b⟩). Tukang Ilir does word for word the same with
 * mirrored pairs ‖a, b‖ = {{b}, {a, b}}. Mang Dullah's bon book writes a signed natural ⟨s, n⟩, with s = 0 for
 * "simpan" (plus), s = 1 for "bon" (minus), and no ⟨1, 0⟩ (there is one zero). τ translates Ulu's into each rival's.
 */
export interface ArithmetizationSigned {
  readonly sign: 0 | 1;
  readonly magnitude: number;
}

/** Ilir's integer for v: ⟨0, v⟩ or ⟨1, −v⟩. */
export const signedOf = (integer: number): ArithmetizationSigned =>
  integer < 0 ? { sign: 1, magnitude: -integer } : { sign: 0, magnitude: integer };

/** The value an Ilir integer stands for (only to name things on screen). */
export const valueOfSigned = ({ sign, magnitude }: ArithmetizationSigned) => (sign === 1 ? -magnitude : magnitude);

/** A representative of Ulu's class for v, shifted k places along the class: ⟨max(v, 0) + k, max(−v, 0) + k⟩. */
export const representativeOf = (integer: number, shift = 0): IntegerSlip =>
  slip(Math.max(integer, 0) + shift, Math.max(-integer, 0) + shift);

/** τ([a, b]) = ⟨0, a − b⟩ when a ≥ b, else ⟨1, b − a⟩: only subtractions that stay in ℕ. */
export const tau = ({ masuk, keluar }: IntegerSlip): ArithmetizationSigned =>
  masuk >= keluar ? { sign: 0, magnitude: masuk - keluar } : { sign: 1, magnitude: keluar - masuk };

/** No minus zero: ⟨1, 0⟩ becomes ⟨0, 0⟩. */
const tidy = (x: ArithmetizationSigned): ArithmetizationSigned => (x.magnitude === 0 ? { sign: 0, magnitude: 0 } : x);

/** Which case of Ilir's rule for + applies. */
export type ArithmetizationAddCase = "same" | "diff";

/** Ilir's sum: same signs add the sizes; different signs take the smaller size from the larger, with its sign. */
export function signedAdd(
  x: ArithmetizationSigned,
  y: ArithmetizationSigned
): { out: ArithmetizationSigned; rule: ArithmetizationAddCase } {
  if (x.sign === y.sign) return { out: tidy({ sign: x.sign, magnitude: x.magnitude + y.magnitude }), rule: "same" };
  const out =
    x.magnitude >= y.magnitude
      ? { sign: x.sign, magnitude: x.magnitude - y.magnitude }
      : { sign: y.sign, magnitude: y.magnitude - x.magnitude };
  return { out: tidy(out), rule: "diff" };
}

/** Ilir's product: the signs combine (same → plus, different → minus), the sizes multiply. */
export const signedMultiply = (
  { sign, magnitude }: ArithmetizationSigned,
  y: ArithmetizationSigned
): ArithmetizationSigned => tidy({ sign: sign === y.sign ? 0 : 1, magnitude: magnitude * y.magnitude });

/** Ilir's order: plus against plus by size, minus against minus by size reversed, every minus below every plus. */
export const signedLessOrEqual = ({ sign, magnitude }: ArithmetizationSigned, y: ArithmetizationSigned): boolean =>
  match([sign, y.sign] as const)
    .with([0, 0], constant(magnitude <= y.magnitude))
    .with([1, 1], constant(y.magnitude <= magnitude))
    .with([1, 0], constant(true))
    .with([0, 1], constant(false))
    .exhaustive();

export const sameSigned = ({ sign, magnitude }: ArithmetizationSigned, y: ArithmetizationSigned) =>
  sign === y.sign && magnitude === y.magnitude;

/** One calculation done by Ulu and by Mang Dullah's bon book, and whether τ carries Ulu's answer to the book's. */
export type ArithmetizationBonResult =
  | {
      operation: "add" | "mul";
      ulu: IntegerSlip;
      bon: ArithmetizationSigned;
      rule: ArithmetizationAddCase | null;
      isAgreed: boolean;
    }
  | { operation: "leq"; ulu: boolean; bon: boolean; isAgreed: boolean };

export function runBon(
  operation: ArithmetizationTwinOperation,
  x: IntegerSlip,
  y: IntegerSlip
): ArithmetizationBonResult {
  const firstSigned = tau(x);
  const secondSigned = tau(y);
  const whenBonAdds = (matchedOperation: "add") => {
    const ulu = addSlips(x, y);
    const bon = signedAdd(firstSigned, secondSigned);
    return { operation: matchedOperation, ulu, bon: bon.out, rule: bon.rule, isAgreed: sameSigned(tau(ulu), bon.out) };
  };
  const whenBonMultiplies = (matchedOperation: "mul") => {
    const ulu = multiplySlips(x, y);
    const bon = signedMultiply(firstSigned, secondSigned);
    return { operation: matchedOperation, ulu, bon, rule: null, isAgreed: sameSigned(tau(ulu), bon) };
  };
  const whenBonCompares = (matchedOperation: "leq") => {
    const isUluLessOrEqual = lessOrEqualSlips(x, y);
    const isBonLessOrEqual = signedLessOrEqual(firstSigned, secondSigned);
    return {
      operation: matchedOperation,
      ulu: isUluLessOrEqual,
      bon: isBonLessOrEqual,
      isAgreed: isUluLessOrEqual === isBonLessOrEqual,
    };
  };
  return match(operation)
    .with("add", whenBonAdds)
    .with("mul", whenBonMultiplies)
    .with("leq", whenBonCompares)
    .exhaustive();
}
