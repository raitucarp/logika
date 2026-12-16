import { find, map, reduce } from "lodash-es";
import { addQ, cmpQ, mulQ, numQ, parseQ, q, showQ, subQ, ZERO, type Q } from "./q";

/**
 * Heights a water line can stop at: a + b√n with fractions a, b (b ≥ 0 in
 * the levels used here) and a whole number n that is not a square. A plain
 * fraction has b = 0. The water line at height v submerges exactly the marks
 * q with q < v: that set is the Dedekind cut of v. Comparisons are exact:
 * the sign of x + y√n follows from the signs of x, y and from x² against y²n.
 */

export interface Surd {
  a: Q;
  b: Q;
  n: number;
}

export const rat = (a: Q): Surd => ({ a, b: ZERO, n: 1 });
export const isRat = (v: Surd) => v.b.n === 0;

/** Exact sign of x + y√n. */
export function signOf(x: Q, y: Q, n: number): number {
  const sx = Math.sign(x.n);
  const sy = Math.sign(y.n);
  if (sy === 0 || sx === sy) return sx || sy;
  if (sx === 0) return sy;
  const c = cmpQ(mulQ(x, x), mulQ(mulQ(y, y), q(n)));
  return c === 0 ? 0 : c > 0 ? sx : sy;
}

/** The radicand two heights share (a fraction takes the other's). */
const radicand = (u: Surd, v: Surd) => (isRat(u) ? v.n : u.n);
const mixed = (u: Surd, v: Surd) => !isRat(u) && !isRat(v) && u.n !== v.n;

export const numSurd = (v: Surd) => numQ(v.a) + numQ(v.b) * Math.sqrt(v.n);

/** Compare two heights: −1, 0 or 1 (different radicands never meet in the levels; they fall back to decimals). */
export function cmpSurd(u: Surd, v: Surd): number {
  if (mixed(u, v)) return Math.sign(numSurd(u) - numSurd(v));
  return signOf(subQ(u.a, v.a), subQ(u.b, v.b), radicand(u, v));
}

export const eqSurd = (u: Surd, v: Surd) => cmpSurd(u, v) === 0;

/** Is the mark q below the water line v (submerged)? */
export const below = (x: Q, v: Surd) => cmpSurd(rat(x), v) < 0;

export function addSurd(u: Surd, v: Surd): Surd {
  if (mixed(u, v)) throw new Error("limboto: heights with different radicands cannot be added here");
  const b = addQ(u.b, v.b);
  return { a: addQ(u.a, v.a), b, n: b.n === 0 ? 1 : radicand(u, v) };
}

export const maxSurd = (vs: Surd[]) => reduce(vs, (m: Surd | null, v) => (m === null || cmpSurd(v, m) > 0 ? v : m), null);

/** One term of a height: "3/2", "-1", "√2", "2√2", "1/2√3". */
function term(t: string): Surd {
  const [coef, root] = t.split("√");
  if (root === undefined) return rat(parseQ(t));
  const b = coef === "" || coef === "+" ? q(1) : coef === "-" ? q(-1) : parseQ(coef);
  return { a: ZERO, b, n: Number(root) };
}

/** Reads a height from the level data: "7/5", "√2", "√2+1/2", "2√2-1". */
export function parseSurd(text: string): Surd {
  const terms = text.replace(/\s|−/g, (c) => (c === "−" ? "-" : "")).match(/[+-]?[^+-]+/g) ?? ["0"];
  return reduce(terms.slice(1), (acc, t) => addSurd(acc, term(t)), term(terms[0]));
}

/** A height as written in the world: "5/4", "√2", "√2 + 1/2", "2√2 − 1". */
export function showSurd(v: Surd): string {
  if (isRat(v)) return showQ(v.a);
  const root = `${v.b.n === v.b.d ? "" : showQ(v.b)}√${v.n}`;
  if (v.a.n === 0) return root;
  return `${root} ${v.a.n < 0 ? "−" : "+"} ${showQ(q(Math.abs(v.a.n), v.a.d))}`;
}

/** The lowest multiple of the step s at or above v: the first mark of that grid not below the water line. */
export function markAtOrAbove(v: Surd, s: Q): Q {
  const k = Math.ceil(numSurd(v) / numQ(s));
  const tries = map([k - 1, k, k + 1], (i) => mulQ(q(i), s));
  return find(tries, (m) => !below(m, v)) ?? tries[2];
}
