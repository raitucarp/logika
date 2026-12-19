import { every, filter, findIndex, map, sumBy } from "lodash-es";
import type { ClimbRound, KidSpec } from "./types";

/**
 * Pure rules of Bonar's climb. A child's count is the size of its subtree;
 * the knot Bonar stands on has infinitely many knots above it and only
 * finitely many children, so (Kőnig) at least one child carries infinitely
 * many. A fogged count is unknown until a lantern shows it, unless every
 * other child is known to be finite: then the fogged one must be ∞.
 */

export interface Kid {
  readonly sym: string;
  readonly count: number | "inf" | "cut";
  readonly isFog: boolean;
}

export const kidOf = ([sym, count, fog]: KidSpec): Kid => ({ sym, count, isFog: fog === "fog" });

/** Is kid i's count visible (never fogged, or lit by a lantern)? */
export const shown = ({ isFog }: Kid, index: number, lit: number[]) => !isFog || lit.includes(index);

/** Index of a kid that must be ∞ because every other living kid is shown finite, or -1. */
export function forced(kids: Kid[], lit: number[]) {
  const open = filter(
    map(kids, (kid, index) => ({ k: kid, i: index })),
    ({ k, i }) => k.count !== "cut" && !(shown(k, i, lit) && k.count !== "inf")
  );
  return open.length === 1 ? open[0].i : -1;
}

export const infIndex = (kids: Kid[]) => findIndex(kids, { count: "inf" });

/** Lanterns a careful climber may need in the worst case: per step, all fogged kids but one (none when ∞ shows). */
export const worstLanterns = ({ kind, steps }: ClimbRound) =>
  kind !== "konig"
    ? 0
    : sumBy(steps, (step) => {
        const kids = map(step.kids, kidOf);
        const inf = kids[infIndex(kids)];
        const fogged = filter(kids, ({ isFog, count }) => isFog && count !== "cut").length;
        return inf && !inf.isFog ? 0 : Math.max(0, fogged - 1);
      });

/** A konig step has exactly one ∞ child (never cut); a wide or finite round has none. */
export const roundSound = ({ steps, kind }: ClimbRound) =>
  every(steps, (step) => {
    const kids = map(step.kids, kidOf);
    const infs = filter(kids, { count: "inf" }).length;
    return kind === "konig" ? infs === 1 : infs === 0;
  });

/** Size of a finite round's tree: the root plus every child's subtree. */
export const finiteSize = ({ steps }: ClimbRound) =>
  1 + sumBy(steps[0]?.kids ?? [], ([, c]) => (typeof c === "number" ? c : 0));
