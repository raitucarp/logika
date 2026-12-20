import { constant, every, filter, find, map, minBy, range, some, sum } from "lodash-es";
import { match } from "ts-pattern";
import {
  add,
  compare,
  half,
  lessOrEqual,
  less,
  multiply,
  parse,
  power,
  rationalOf,
  sub,
  toNumber,
  type Rational,
} from "./rational";
import { limitOf, sameNote, stringAt } from "./sequence";
import type { BisectStep, MixStep, OtherString, ToneSet } from "./types";
import type { ListedTones, WhenSquareSetInput } from "./rules-types";
import { otherwiseNegative, whenLimitAboveZero, whenZeroLimit } from "./rules-helpers";

/** Pure rules of the workshop: bisection tests, Stevin's digits, notes and their order, and stars. */

/** The midpoint test of the completeness proof against the set S. */
export interface Test {
  /** Every member of S lies at or below a: the upper peg may come down to a. */
  readonly isAllBelow: boolean;
  /** Some member of S lies at or above a: the lower peg may come up to a. */
  readonly isSomeAbove: boolean;
}

export function testMid(set: ToneSet, rational: Rational): Test {
  const whenTones = (toneSet: ListedTones) => {
    const tones = map(toneSet.tones, parse);
    const isAtMostProbe = (candidateRational: Rational) => lessOrEqual(candidateRational, rational);
    const isAtLeastProbe = (candidateRational: Rational) => lessOrEqual(rational, candidateRational);
    return { isAllBelow: every(tones, isAtMostProbe), isSomeAbove: some(tones, isAtLeastProbe) };
  };
  const whenSquareSet = ({ radicand }: WhenSquareSetInput) => {
    // S = {x : x·x < r}: a is above all of S exactly when a ≥ 0 and a·a ≥ r.
    const isAbove =
      compare(rational, rationalOf(0)) >= 0 && lessOrEqual(rationalOf(radicand), multiply(rational, rational));
    return { isAllBelow: isAbove, isSomeAbove: !isAbove };
  };
  return match(set).with({ kind: "tones" }, whenTones).with({ kind: "sq" }, whenSquareSet).exhaustive();
}

/** One bisection turn: the new pegs after testing the midpoint. */
export function bisectTurn(set: ToneSet, rational: Rational, otherRational: Rational) {
  const currentRational = half(rational, otherRational);
  const test = testMid(set, currentRational);
  return {
    currentRational,
    age: test,
    upperPeg: test.isAllBelow ? currentRational : rational,
    lowerPeg: test.isSomeAbove ? currentRational : otherRational,
  };
}

/** How many tests bring the gap below ε (fewer when the pegs meet exactly). */
export function bisectNeed(step: BisectStep): number {
  const { set, upperStart, lowerStart } = step;
  const epsilon = parse(step.epsilon);
  const run = (rational: Rational, otherRational: Rational, testCount: number): number =>
    less(sub(rational, otherRational), epsilon) || testCount > 60
      ? testCount
      : (({ upperPeg, lowerPeg }) => run(upperPeg, lowerPeg, testCount + 1))(bisectTurn(set, rational, otherRational));
  return run(parse(upperStart), parse(lowerStart), 0);
}

/** Stevin: the candidate x + d/10^k, and whether it is still below the note √r (x·x < r). */
export const candidate = (rational: Rational, digit: number, digitPlace: number) =>
  add(rational, rationalOf(digit, BigInt(10) ** BigInt(digitPlace)));
export const below = (rational: Rational, row: number) => less(multiply(rational, rational), rationalOf(row));
/** The right digit: the largest whose candidate is still below. */
export const rightDigit = (rational: Rational, digitPlace: number, radicand: number) => {
  const isDigitBelow = (index: number) => below(candidate(rational, index, digitPlace), radicand);
  return find(range(9, -1, -1), isDigitBelow) ?? 0;
};

export type SignClass = "pos" | "zero" | "neg";

/** A difference is positive when it is not 0 as a note and eventually stays above 0. */
export function signOf(string: OtherString): SignClass {
  const limit = limitOf(string.sequence);
  const isZeroLimit = () => sameNote(limit, 0);
  return match(limit)
    .when(isZeroLimit, whenZeroLimit)
    .when(constant(limit > 0), whenLimitAboveZero)
    .otherwise(otherwiseNegative);
}

/** Do the first turns all lie above 0 (the trap of a difference that only tends to 0)? */
export const allAbove = (string: OtherString, turns: number) => {
  const isCompareAboveZero = (turn: number) => compare(stringAt(string, turn), rationalOf(0)) > 0;
  return every(range(turns), isCompareAboveZero);
};

/** The lowest string not yet hung (the next one in order). */
export const lowestLeft = (strings: OtherString[], hung: string[]) => {
  const isUnhungString = ({ id }: OtherString) => !hung.includes(id);
  const readLimit = ({ sequence }: OtherString) => limitOf(sequence);
  return minBy(filter(strings, isUnhungString), readLimit);
};

/** Turn by turn sum or product of two strings. */
export const mixAt = (operation: MixStep["operation"], string: OtherString, otherString: OtherString, turn: number) =>
  operation === "add"
    ? add(stringAt(string, turn), stringAt(otherString, turn))
    : multiply(stringAt(string, turn), stringAt(otherString, turn));

export const mixNote = (operation: MixStep["operation"], { sequence }: OtherString, otherString: OtherString) =>
  operation === "add"
    ? limitOf(sequence) + limitOf(otherString.sequence)
    : limitOf(sequence) * limitOf(otherString.sequence);

export const mixHits = ({ operation, target }: MixStep, string: OtherString, otherString: OtherString) =>
  sameNote(mixNote(operation, string, otherString), toNumber(parse(target)));

/** Every pair of different strings whose mix settles on the target (for the solver and hints). */
export const mixAnswers = (step: MixStep) => {
  const createMixAnswer = (string: OtherString, index: number) => {
    const pairWithString = (otherString: OtherString) => [string, otherString] as const;
    return step.strings.slice(index + 1).map(pairWithString);
  };
  const hitsTarget = ([x, y]: readonly [OtherString, OtherString]) => mixHits(step, x, y);
  return filter(step.strings.flatMap(createMixAnswer), hitsTarget);
};

/** Stars from blemishes: mistakes plus turns beyond par. */
export const starsFor = (blemish: number): 1 | 2 | 3 =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish <= 0), constant(3))
    .when(constant(blemish <= 2), constant(2))
    .otherwise(constant(1));

export const overParent = (turns: number[], pars: number[], slack: number) => {
  const countExtraTurns = (turn: number, index: number) => Math.max(0, turn - (pars[index] ?? 0));
  return Math.max(0, sum(turns.map(countExtraTurns)) - slack);
};

/** 1/10^k, the band a Stevin decimal is guaranteed within after its k-th turn. */
export const tenth = (turn: number) => power(rationalOf(1, 10), turn);
