import { match, P } from "ts-pattern";
import { greatestCommonDivisor, isInteger, normalized, qadd, qmul, qneg, type Rational } from "./numbers";
import type { Build, Representative } from "./types";
import { constant } from "lodash-es";

interface WhenSlipAddsInput {
  by: Rational;
}

/**
 * How each builder carries out a lever on its own record. Slips follow the
 * chapter's definitions: [a, b] + [c, d] = [a + c, b + d] and
 * [a, b] × [c, d] = [ac + bd, ad + bc], so adding n is adding [n, 0] and
 * adding −n is adding [0, n]; "frac" follows [p, q] + [c, d] = [pd + qc, qd]
 * and [p, q] × [c, d] = [pc, qd]. "Ringkas" strikes out what a record carries
 * twice (in-and-out pairs, a common factor) and never changes the number.
 */

export type BuildOperation =
  | { readonly operation: "add" | "mul"; readonly by: Rational }
  | { readonly operation: "neg" }
  | { readonly operation: "ringkas" };

const isSlip = (build: Build) => build === "slip" || build === "slipAlt";

/** The number a record names. */
export const valueOf = (build: Build, representative: Representative): Rational =>
  isSlip(build) ? [representative[0] - representative[1], 1] : normalized(representative);

/** The plainest record of a value: [n, 0] or [0, n] for slips, lowest terms otherwise. */
export const canonical = (build: Build, rational: Rational): Representative => {
  const isSlipBuild = (): boolean => isSlip(build);
  const whenSlipCanonical = (): Representative => (rational[0] >= 0 ? [rational[0], 0] : [0, -rational[0]]);
  const otherwiseNormalized = (): Representative => normalized(rational);
  return match(build).returnType<Representative>().when(isSlipBuild, whenSlipCanonical).otherwise(otherwiseNormalized);
};

/** Does the builder's world contain the natural numbers themselves? */
export const holdsNat = (build: Build) => build === "signed";

/** How full the raft is (compared with its capacity). */
export const loadOf = (build: Build, representative: Representative) => {
  const isSlipBuild = (): boolean => isSlip(build);
  const whenSlipLoad = () => representative[0] + representative[1];
  const whenFractionLoad = () => Math.max(Math.abs(representative[0]), Math.abs(representative[1]));
  return match(build)
    .when(isSlipBuild, whenSlipLoad)
    .when(constant(build === "frac"), whenFractionLoad)
    .otherwise(constant(0));
};

const slipTimes = (representative: Representative, factor: number): Representative =>
  factor >= 0
    ? [representative[0] * factor, representative[1] * factor]
    : [representative[1] * -factor, representative[0] * -factor];

function slipApply(representative: Representative, operation: BuildOperation): Representative | null {
  const whenSlipAdds = ({ by }: WhenSlipAddsInput): Representative | null => {
    const isNotIntegerCandidate = (): boolean => !isInteger(by);
    const isNonnegativeAddend = (): boolean => by[0] >= 0;
    const whenNonnegativeAddend = (): Representative | null => [representative[0] + by[0], representative[1]];
    const otherwiseNegativeAddend = (): Representative | null => [representative[0], representative[1] - by[0]];
    return match(by)
      .returnType<Representative | null>()
      .when(isNotIntegerCandidate, constant(null))
      .when(isNonnegativeAddend, whenNonnegativeAddend)
      .otherwise(otherwiseNegativeAddend);
  };
  const whenSlipMultiplies = ({ by }: WhenSlipAddsInput): Representative | null =>
    isInteger(by) ? slipTimes(representative, by[0]) : null;
  const whenSlipNegates = (): Representative | null => [representative[1], representative[0]];
  const whenSlipReduces = (): Representative | null => {
    const sharedAmount = Math.min(representative[0], representative[1]);
    return [representative[0] - sharedAmount, representative[1] - sharedAmount];
  };
  return match(operation)
    .returnType<Representative | null>()
    .with({ operation: "add" }, whenSlipAdds)
    .with({ operation: "mul" }, whenSlipMultiplies)
    .with({ operation: "neg" }, whenSlipNegates)
    .with({ operation: "ringkas" }, whenSlipReduces)
    .exhaustive();
}

function fractionApply(representative: Representative, operation: BuildOperation): Representative {
  const whenFractionAdds = ({ by }: WhenSlipAddsInput): Representative => [
    representative[0] * by[1] + representative[1] * by[0],
    representative[1] * by[1],
  ];
  const whenFractionMultiplies = ({ by }: WhenSlipAddsInput): Representative => [
    representative[0] * by[0],
    representative[1] * by[1],
  ];
  const whenFractionNegates = (): Representative => [-representative[0], representative[1]];
  const whenFractionReduces = (): Representative => {
    const divisor = greatestCommonDivisor(representative[0], representative[1]) || 1;
    return [representative[0] / divisor + 0, representative[1] / divisor];
  };
  return match(operation)
    .returnType<Representative>()
    .with({ operation: "add" }, whenFractionAdds)
    .with({ operation: "mul" }, whenFractionMultiplies)
    .with({ operation: "neg" }, whenFractionNegates)
    .with({ operation: "ringkas" }, whenFractionReduces)
    .exhaustive();
}

export function valueApply(representative: Representative, operation: BuildOperation): Representative {
  const whenValueAdds = ({ by }: WhenSlipAddsInput) => qadd(representative, by);
  const whenValueMultiplies = ({ by }: WhenSlipAddsInput) => qmul(representative, by);
  const whenValueNegates = () => qneg(representative);
  return match(operation)
    .with({ operation: "add" }, whenValueAdds)
    .with({ operation: "mul" }, whenValueMultiplies)
    .with({ operation: "neg" }, whenValueNegates)
    .with({ operation: "ringkas" }, constant(representative))
    .exhaustive();
}

/** The record after the lever, or null when the lever means nothing to this builder. */
export const applyOperation = (
  build: Build,
  representative: Representative,
  operation: BuildOperation
): Representative | null => {
  const whenSlipOrSlipAlt = () => slipApply(representative, operation);
  const whenFractionBuild = () => fractionApply(representative, operation);
  const otherwiseValueBuild = () => valueApply(representative, operation);
  return match(build)
    .with(P.union("slip", "slipAlt"), whenSlipOrSlipAlt)
    .with("frac", whenFractionBuild)
    .otherwise(otherwiseValueBuild);
};

/** Does `ringkas` change this record? */
export const canTidy = (build: Build, representative: Representative) => {
  const next = applyOperation(build, representative, { operation: "ringkas" });
  return !!next && (next[0] !== representative[0] || next[1] !== representative[1]);
};
