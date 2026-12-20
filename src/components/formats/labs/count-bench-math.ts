import { countBy, filter, isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CountArrow } from "@/data/schema/cantor-lab";
import { mapReport, type MapReport } from "./function-basics-function-math";

interface IsTooManyToInjectInput {
  sizes: readonly [number, number];
}

interface IsNotEmptyManyInput {
  report: MapReport;
}

interface IsNotEmptyCandidateInput {
  crowded: string[];
}

/** What the bench says about the arrows drawn from A to B (both finite). */
export type CompareVerdict = "tooMany" | "missing" | "many" | "crowded" | "equal" | "smaller";

export interface CompareReport {
  readonly report: MapReport;
  /** Members of B that receive two arrows or more (the arrows are then not one-to-one). */
  readonly crowded: string[];
  readonly isInjective: boolean;
  readonly verdict: CompareVerdict;
}

/** Members of B hit by two arrows or more (from members of A). */
export const crowdedOf = (first: string[], second: string[], arrows: CountArrow[]) => {
  const isInFirst = ({ from }: CountArrow) => first.includes(from);
  const hits = countBy(filter(arrows, isInFirst), "to");
  const isCrowded = (y: string) => (hits[y] ?? 0) > 1;
  return filter(second, isCrowded);
};

const whenTooMany = () => "tooMany" as const;
const whenNotEmptyMany = () => "many" as const;
const whenNotEmptyMissing = () => "missing" as const;
const whenNotEmptyCandidate = () => "crowded" as const;
const whenNumeratorOfDenominator = () => "equal" as const;
const otherwiseVerdict = () => "smaller" as const;

/**
 * Reads the arrows A → B: a function needs exactly one arrow from each member of A, an injection never sends
 * two to the same member of B. For finite sets an injection A → B exists iff |A| ≤ |B|, and a bijection iff
 * |A| = |B|: so a drawn injection shows A ⪯ B, and with |A| < |B| even A ≺ B, while B ⪯ A fails.
 */
export function compareOf(first: string[], second: string[], arrows: CountArrow[]): CompareReport {
  const report = mapReport(first, second, arrows);
  const crowded = crowdedOf(first, second, arrows);
  const isInjective = report.isFunction && isEmpty(crowded);
  const isTooManyToInject = ({ sizes: [numerator, denominator] }: IsTooManyToInjectInput) =>
    numerator > denominator && !isInjective;
  const isNotEmptyMany = ({ report }: IsNotEmptyManyInput) => !isEmpty(report.many);
  const isNotEmptyMissing = ({ report }: IsNotEmptyManyInput) => !isEmpty(report.missing);
  const isNotEmptyCandidate = ({ crowded: crowdedMembers }: IsNotEmptyCandidateInput) => !isEmpty(crowdedMembers);
  const isNumeratorOfDenominator = ({ sizes: [numerator, denominator] }: IsTooManyToInjectInput) =>
    numerator === denominator;
  const verdict = match({ report, crowded, sizes: [first.length, second.length] })
    .when(isTooManyToInject, whenTooMany)
    .when(isNotEmptyMany, whenNotEmptyMany)
    .when(isNotEmptyMissing, whenNotEmptyMissing)
    .when(isNotEmptyCandidate, whenNotEmptyCandidate)
    .when(isNumeratorOfDenominator, whenNumeratorOfDenominator)
    .otherwise(otherwiseVerdict);
  return { report, crowded, isInjective, verdict };
}

/** The arrows turned round: every arrow x → y becomes y → x (used when the bench swaps A and B). */
export const reverseArrows = (arrows: CountArrow[]): CountArrow[] => {
  const createReverseArrow = ({ to, from }: CountArrow) => ({ from: to, to: from });
  return map(arrows, createReverseArrow);
};
