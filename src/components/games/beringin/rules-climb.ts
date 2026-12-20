import { every, filter, findIndex, map, sumBy } from "lodash-es";
import type { ClimbRound, KidSpecification, StepSpecification } from "./types";

interface IsPossiblyInfiniteInput {
  kid: Kid;
  index: number;
}

/**
 * Pure rules of Bonar's climb. A child's count is the size of its subtree;
 * the knot Bonar stands on has infinitely many knots above it and only
 * finitely many children, so (Kőnig) at least one child carries infinitely
 * many. A fogged count is unknown until a lantern shows it, unless every
 * other child is known to be finite: then the fogged one must be ∞.
 */

export interface Kid {
  readonly symbol: string;
  readonly count: number | "inf" | "cut";
  readonly isFog: boolean;
}

export const kidOf = ([symmetric, count, fog]: KidSpecification): Kid => ({
  symbol: symmetric,
  count,
  isFog: fog === "fog",
});

/** Is kid i's count visible (never fogged, or lit by a lantern)? */
export const shown = ({ isFog }: Kid, index: number, lit: number[]) => !isFog || lit.includes(index);

const pairKidWithIndex = (kid: Kid, index: number) => ({ kid, index });

/** Index of a kid that must be ∞ because every other living kid is shown finite, or -1. */
export function forced(kids: Kid[], lit: number[]) {
  const isPossiblyInfinite = ({ kid, index }: IsPossiblyInfiniteInput) =>
    kid.count !== "cut" && !(shown(kid, index, lit) && kid.count !== "inf");
  const open = filter(map(kids, pairKidWithIndex), isPossiblyInfinite);
  return open.length === 1 ? open[0].index : -1;
}

export const infinityIndex = (kids: Kid[]) => findIndex(kids, { count: "inf" });

const isFoggedKid = ({ isFog, count }: Kid) => isFog && count !== "cut";
const countStepLanterns = (step: StepSpecification) => {
  const kids = map(step.kids, kidOf);
  const infinity = kids[infinityIndex(kids)];
  const fogged = filter(kids, isFoggedKid).length;
  return infinity && !infinity.isFog ? 0 : Math.max(0, fogged - 1);
};

/** Lanterns a careful climber may need in the worst case: per step, all fogged kids but one (none when ∞ shows). */
export const worstLanterns = ({ kind, steps }: ClimbRound) => (kind !== "konig" ? 0 : sumBy(steps, countStepLanterns));

/** A konig step has exactly one ∞ child (never cut); a wide or finite round has none. */
export const roundSound = ({ steps, kind }: ClimbRound) => {
  const isSoundStep = (step: StepSpecification) => {
    const kids = map(step.kids, kidOf);
    const infs = filter(kids, { count: "inf" }).length;
    return kind === "konig" ? infs === 1 : infs === 0;
  };
  return every(steps, isSoundStep);
};

/** Size of a finite round's tree: the root plus every child's subtree. */
export const finiteSize = ({ steps }: ClimbRound) => {
  const readSubtreeSize = ([, subtreeSize]: KidSpecification) => (typeof subtreeSize === "number" ? subtreeSize : 0);
  return 1 + sumBy(steps[0]?.kids ?? [], readSubtreeSize);
};
