import { constant } from "lodash-es";
import { match } from "ts-pattern";
import {
  compareRational,
  isEqualRational,
  multiplyRational,
  parseRational,
  makeRational,
  type Rational,
} from "./fractions";
import { below, parseSurd } from "./surd";
import type { MarkSetSpecification } from "./types";

export interface WhenBelowHasMarkInput {
  at: string;
}

interface WhenHoleInput {
  at: string;
  gap: string;
}

interface WhenBandInput {
  low: string;
  at: string;
}

interface WhenPlusInput {
  at: string;
  extra: string;
}

export interface WhenSquareHasMarkInput {
  hasNegatives?: boolean;
  squareBound: number;
  isInclusive?: boolean;
}

const square = (rational: Rational) => multiplyRational(rational, rational);

/** Is the mark q in the set? */
export function has(set: MarkSetSpecification, rational: Rational): boolean {
  const whenBelowHasMark = ({ at }: WhenBelowHasMarkInput) => below(rational, parseSurd(at));
  const whenUptoHasMark = ({ at }: WhenBelowHasMarkInput) => compareRational(rational, parseRational(at)) <= 0;
  const whenHole = ({ at, gap }: WhenHoleInput) =>
    below(rational, parseSurd(at)) && !isEqualRational(rational, parseRational(gap));
  const whenBand = ({ low, at }: WhenBandInput) =>
    compareRational(parseRational(low), rational) < 0 && below(rational, parseSurd(at));
  const whenPlus = ({ at, extra }: WhenPlusInput) =>
    below(rational, parseSurd(at)) || isEqualRational(rational, parseRational(extra));
  const whenSquareHasMark = ({ hasNegatives, squareBound, isInclusive }: WhenSquareHasMarkInput) =>
    (hasNegatives === true && rational.numerator < 0) ||
    compareRational(square(rational), makeRational(squareBound)) < (isInclusive ? 1 : 0);
  return match(set)
    .with({ kind: "below" }, whenBelowHasMark)
    .with({ kind: "upto" }, whenUptoHasMark)
    .with({ kind: "none" }, constant(false))
    .with({ kind: "all" }, constant(true))
    .with({ kind: "hole" }, whenHole)
    .with({ kind: "band" }, whenBand)
    .with({ kind: "plus" }, whenPlus)
    .with({ kind: "square" }, whenSquareHasMark)
    .exhaustive();
}
