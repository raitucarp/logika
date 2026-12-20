import { constant, find, map, reduce } from "lodash-es";
import { match } from "ts-pattern";
import {
  addRational,
  compareRational,
  multiplyRational,
  rationalToNumber,
  parseRational,
  makeRational,
  showRational,
  subtractRational,
  ZERO,
  type Rational,
} from "./fractions";

/**
 * Heights a water line can stop at: a + b√n with fractions a, b (b ≥ 0 in
 * the levels used here) and a whole number n that is not a square. A plain
 * fraction has b = 0. The water line at height v submerges exactly the marks
 * q with q < v: that set is the Dedekind cut of v. Comparisons are exact:
 * the sign of x + y√n follows from the signs of x, y and from x² against y²n.
 */

export interface Surd {
  readonly rationalPart: Rational;
  readonly rootFactor: Rational;
  readonly underRoot: number;
}

export const otherRational = (rational: Rational): Surd => ({ rationalPart: rational, rootFactor: ZERO, underRoot: 1 });
export const isRational = ({ rootFactor }: Surd) => rootFactor.numerator === 0;

/** Exact sign of x + y√n. */
export function signOf(rational: Rational, otherRational: Rational, underRoot: number): number {
  const screenX = Math.sign(rational.numerator);
  const screenY = Math.sign(otherRational.numerator);
  if (screenY === 0 || screenX === screenY) return screenX || screenY;
  if (screenX === 0) return screenY;
  const comparison = compareRational(
    multiplyRational(rational, rational),
    multiplyRational(multiplyRational(otherRational, otherRational), makeRational(underRoot))
  );
  return match(comparison)
    .when(constant(comparison === 0), constant(0))
    .when(constant(comparison > 0), constant(screenX))
    .otherwise(constant(screenY));
}

/** The radicand two heights share (a fraction takes the other's). */
const radicand = (surd: Surd, { underRoot }: Surd) => (isRational(surd) ? underRoot : surd.underRoot);
const mixed = (surd: Surd, otherSurd: Surd) =>
  !isRational(surd) && !isRational(otherSurd) && surd.underRoot !== otherSurd.underRoot;

export const numberSurd = ({ rationalPart, rootFactor, underRoot }: Surd) =>
  rationalToNumber(rationalPart) + rationalToNumber(rootFactor) * Math.sqrt(underRoot);

/** Compare two heights: −1, 0 or 1 (different radicands never meet in the levels; they fall back to decimals). */
export function compareSurd(surd: Surd, otherSurd: Surd): number {
  const { rationalPart, rootFactor } = surd;
  if (mixed(surd, otherSurd)) return Math.sign(numberSurd(surd) - numberSurd(otherSurd));
  return signOf(
    subtractRational(rationalPart, otherSurd.rationalPart),
    subtractRational(rootFactor, otherSurd.rootFactor),
    radicand(surd, otherSurd)
  );
}

export const equalSurd = (surd: Surd, otherSurd: Surd) => compareSurd(surd, otherSurd) === 0;

/** Is the mark q below the water line v (submerged)? */
export const below = (rational: Rational, surd: Surd) => compareSurd(otherRational(rational), surd) < 0;

export function addSurd(surd: Surd, otherSurd: Surd): Surd {
  const { rootFactor, rationalPart } = surd;
  if (mixed(surd, otherSurd)) throw new Error("limboto: heights with different radicands cannot be added here");
  const rational = addRational(rootFactor, otherSurd.rootFactor);
  return {
    rationalPart: addRational(rationalPart, otherSurd.rationalPart),
    rootFactor: rational,
    underRoot: rational.numerator === 0 ? 1 : radicand(surd, otherSurd),
  };
}

const keepHigherSurd = (surd: Surd | null, otherSurd: Surd) =>
  surd === null || compareSurd(otherSurd, surd) > 0 ? otherSurd : surd;

export const maxSurd = (versus: Surd[]) => reduce(versus, keepHigherSurd, null);

const whenImplicitOne = () => makeRational(1);
const whenImplicitMinusOne = () => makeRational(-1);

/** One term of a height: "3/2", "-1", "√2", "2√2", "1/2√3". */
function term(text: string): Surd {
  const [coefficient, root] = text.split("√");
  if (root === undefined) return otherRational(parseRational(text));
  const otherwiseRational = () => parseRational(coefficient);
  const rational = match(coefficient)
    .when(constant(coefficient === "" || coefficient === "+"), whenImplicitOne)
    .when(constant(coefficient === "-"), whenImplicitMinusOne)
    .otherwise(otherwiseRational);
  return { rationalPart: ZERO, rootFactor: rational, underRoot: Number(root) };
}

const normalizeSurdCharacter = (character: string) => (character === "−" ? "-" : "");
const addParsedTerm = (accumulator: Surd, termText: string) => addSurd(accumulator, term(termText));

/** Reads a height from the level data: "7/5", "√2", "√2+1/2", "2√2-1". */
export function parseSurd(text: string): Surd {
  const terms = text.replace(/\s|−/g, normalizeSurdCharacter).match(/[+-]?[^+-]+/g) ?? ["0"];
  return reduce(terms.slice(1), addParsedTerm, term(terms[0]));
}

/** A height as written in the world: "5/4", "√2", "√2 + 1/2", "2√2 − 1". */
export function showSurd(surd: Surd): string {
  const { rationalPart, rootFactor, underRoot } = surd;
  if (isRational(surd)) return showRational(rationalPart);
  const root = `${rootFactor.numerator === rootFactor.denominator ? "" : showRational(rootFactor)}√${underRoot}`;
  if (rationalPart.numerator === 0) return root;
  return `${root} ${rationalPart.numerator < 0 ? "−" : "+"} ${showRational(makeRational(Math.abs(rationalPart.numerator), rationalPart.denominator))}`;
}

/** The lowest multiple of the step s at or above v: the first mark of that grid not below the water line. */
export function markAtOrAbove(surd: Surd, rational: Rational): Rational {
  const stepCount = Math.ceil(numberSurd(surd) / rationalToNumber(rational));
  const createTry = (index: number) => multiplyRational(makeRational(index), rational);
  const tries = map([stepCount - 1, stepCount, stepCount + 1], createTry);
  const isNotUnderWater = (candidateRational: Rational) => !below(candidateRational, surd);
  return find(tries, isNotUnderWater) ?? tries[2];
}
