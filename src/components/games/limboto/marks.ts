import { constant, find, flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { addRational, multiplyRational, rationalToNumber, makeRational, type Rational } from "./fractions";
import { below, compareSurd, markAtOrAbove, parseSurd, otherRational, type Surd } from "./surd";
import type { Clause, MarkSetSpecification } from "./types";
import type { WhenBelowHasMarkInput, WhenSquareHasMarkInput } from "./marks-membership";

interface WhenSquareValueInput {
  squareBound: number;
}

/**
 * Sets of marks on a post, as Om Ilyas proposes them or as a rule valve
 * reads them, and the three clauses of a cut: never empty and never the
 * whole post, closed downwards (water fills from the bottom, no dry mark
 * under a wet one), and no highest wet mark. `clauseOf` names the first
 * clause a set breaks ("ok" when it is a cut); `valueOf` gives the height
 * of a cut. Windows: the nine marks a post shows at a zoom.
 */

const isSquare = (number: number) => Number.isInteger(Math.sqrt(number));

const whenBelowClause = () => "ok" as const;
const whenUptoClause = () => "top" as const;
const whenNone = () => "empty" as const;
const whenAll = () => "whole" as const;
const whenHoleOrBandOrPlus = () => "gap" as const;
const whenSquareClause = ({ hasNegatives, squareBound, isInclusive }: WhenSquareHasMarkInput) => {
  const isSquareSquareBoundAndInclusive = () => isSquare(squareBound) && isInclusive;
  return match(hasNegatives)
    .when(constant(!hasNegatives), whenHoleOrBandOrPlus)
    .when(isSquareSquareBoundAndInclusive, whenUptoClause)
    .otherwise(whenBelowClause);
};

/** The first clause of a cut the set breaks, or "ok". */
export function clauseOf(set: MarkSetSpecification): Clause {
  return match(set)
    .with({ kind: "below" }, whenBelowClause)
    .with({ kind: "upto" }, whenUptoClause)
    .with({ kind: "none" }, whenNone)
    .with({ kind: "all" }, whenAll)
    .with({ kind: "hole" }, { kind: "band" }, { kind: "plus" }, whenHoleOrBandOrPlus)
    .with({ kind: "square" }, whenSquareClause)
    .exhaustive();
}

const whenSquareValue = ({ squareBound }: WhenSquareValueInput) =>
  isSquare(squareBound)
    ? otherRational(makeRational(Math.sqrt(squareBound)))
    : { rationalPart: makeRational(0), rootFactor: makeRational(1), underRoot: squareBound };
const whenBelowValue = ({ at }: WhenBelowHasMarkInput) => parseSurd(at);
const otherwiseZeroHeight = () => otherRational(makeRational(0));

/** The height of a cut (call only when `clauseOf` says "ok"). */
export function valueOf(set: MarkSetSpecification): Surd {
  return match(set)
    .with({ kind: "square" }, whenSquareValue)
    .with({ kind: "below" }, whenBelowValue)
    .otherwise(otherwiseZeroHeight);
}

/** The mark of the grid step s nearest to a height (only for centring a window). */
const nearest = (height: number, rational: Rational) =>
  multiplyRational(makeRational(Math.round(height / rationalToNumber(rational))), rational);

/**
 * The marks a post shows (nine on wide screens, five on tall ones): at zoom 0
 * of a wide screen the level's base window from `base` upwards, otherwise a
 * window centred on `focus` with the zoom's step.
 */
export function windowOf(grid: Rational[], zoom: number, base: Rational, focus: number, count = 9): Rational[] {
  const rational = grid[Math.min(zoom, grid.length - 1)];
  const from =
    zoom === 0 && count === 9
      ? base
      : addRational(nearest(focus, rational), multiplyRational(makeRational(-Math.floor(count / 2)), rational));
  const createWindowMark = (index: number) => addRational(from, multiplyRational(makeRational(index), rational));
  return map(range(count), createWindowMark);
}

const createFinerSteps = (index: number) => [makeRational(1, 10 ** index), makeRational(1, 2 ** (index + 4))];

/**
 * A mark in [lo, hi): submerged under hi but not under lo. It is taken from
 * the coarsest grid of the level that has one, then from finer tenths, so the
 * player can find it on the post; null when lo ≥ hi.
 */
export function witness(surd: Surd, otherSurd: Surd, grid: Rational[]): Rational | null {
  if (compareSurd(surd, otherSurd) >= 0) return null;
  const steps = [...grid, ...flatMap(range(1, 7), createFinerSteps)];
  const findMarkOnGrid = (rational: Rational) => markAtOrAbove(surd, rational);
  const hits = map(steps, findMarkOnGrid);
  const isBelowUpperHeight = (rational: Rational) => below(rational, otherSurd);
  return find(hits, isBelowUpperHeight) ?? null;
}
