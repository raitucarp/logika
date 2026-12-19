import { find, map, reduce } from "lodash-es";
import { match } from "ts-pattern";
import { addQ, cmpQ, mulQ, numQ, parseQ, q, showQ, subQ, ZERO, type Q } from "./q";

/**
 * Heights a water line can stop at: a + b√n with fractions a, b (b ≥ 0 in
 * the levels used here) and a whole number n that is not a square. A plain
 * fraction has b = 0. The water line at height v submerges exactly the marks
 * q with q < v: that set is the Dedekind cut of v. Comparisons are exact:
 * the sign of x + y√n follows from the signs of x, y and from x² against y²n.
 */

export interface Surd {
  readonly a: Q;
  readonly b: Q;
  readonly n: number;
}

export const rat = (rational: Q): Surd => ({ a: rational, b: ZERO, n: 1 });
export const isRat = ({ b }: Surd) => b.n === 0;

/** Exact sign of x + y√n. */
export function signOf(rational: Q, otherRational: Q, n: number): number {
  const sx = Math.sign(rational.n);
  const sy = Math.sign(otherRational.n);
  if (sy === 0 || sx === sy) return sx || sy;
  if (sx === 0) return sy;
  const c = cmpQ(mulQ(rational, rational), mulQ(mulQ(otherRational, otherRational), q(n)));
  return match(c)
    .when(() => c === 0, () => 0)
    .when(() => c > 0, () => sx)
    .otherwise(() => sy);
}

/** The radicand two heights share (a fraction takes the other's). */
const radicand = (surd: Surd, { n }: Surd) => (isRat(surd) ? n : surd.n);
const mixed = (surd: Surd, otherSurd: Surd) => !isRat(surd) && !isRat(otherSurd) && surd.n !== otherSurd.n;

export const numSurd = ({ a, b, n }: Surd) => numQ(a) + numQ(b) * Math.sqrt(n);

/** Compare two heights: −1, 0 or 1 (different radicands never meet in the levels; they fall back to decimals). */
export function cmpSurd(surd: Surd, otherSurd: Surd): number {
  const { a, b } = surd;
  if (mixed(surd, otherSurd)) return Math.sign(numSurd(surd) - numSurd(otherSurd));
  return signOf(subQ(a, otherSurd.a), subQ(b, otherSurd.b), radicand(surd, otherSurd));
}

export const eqSurd = (surd: Surd, otherSurd: Surd) => cmpSurd(surd, otherSurd) === 0;

/** Is the mark q below the water line v (submerged)? */
export const below = (rational: Q, surd: Surd) => cmpSurd(rat(rational), surd) < 0;

export function addSurd(surd: Surd, otherSurd: Surd): Surd {
  const { b, a } = surd;
  if (mixed(surd, otherSurd)) throw new Error("limboto: heights with different radicands cannot be added here");
  const rational = addQ(b, otherSurd.b);
  return { a: addQ(a, otherSurd.a), b: rational, n: rational.n === 0 ? 1 : radicand(surd, otherSurd) };
}

export const maxSurd = (vs: Surd[]) => reduce(vs, (surd: Surd | null, otherSurd) => (surd === null || cmpSurd(otherSurd, surd) > 0 ? otherSurd : surd), null);

/** One term of a height: "3/2", "-1", "√2", "2√2", "1/2√3". */
function term(text: string): Surd {
  const [coef, root] = text.split("√");
  if (root === undefined) return rat(parseQ(text));
  const rational = match(coef)
    .when(() => coef === "" || coef === "+", () => q(1))
    .when(() => coef === "-", () => q(-1))
    .otherwise(() => parseQ(coef));
  return { a: ZERO, b: rational, n: Number(root) };
}

/** Reads a height from the level data: "7/5", "√2", "√2+1/2", "2√2-1". */
export function parseSurd(text: string): Surd {
  const terms = text.replace(/\s|−/g, (c) => (c === "−" ? "-" : "")).match(/[+-]?[^+-]+/g) ?? ["0"];
  return reduce(terms.slice(1), (acc, t) => addSurd(acc, term(t)), term(terms[0]));
}

/** A height as written in the world: "5/4", "√2", "√2 + 1/2", "2√2 − 1". */
export function showSurd(surd: Surd): string {
  const { a, b, n } = surd;
  if (isRat(surd)) return showQ(a);
  const root = `${b.n === b.d ? "" : showQ(b)}√${n}`;
  if (a.n === 0) return root;
  return `${root} ${a.n < 0 ? "−" : "+"} ${showQ(q(Math.abs(a.n), a.d))}`;
}

/** The lowest multiple of the step s at or above v: the first mark of that grid not below the water line. */
export function markAtOrAbove(surd: Surd, rational: Q): Q {
  const k = Math.ceil(numSurd(surd) / numQ(rational));
  const tries = map([k - 1, k, k + 1], (index) => mulQ(q(index), rational));
  return find(tries, (candidateRational) => !below(candidateRational, surd)) ?? tries[2];
}
