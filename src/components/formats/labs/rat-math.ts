import { filter, flatMap, map, range, sortBy } from "lodash-es";

/** A pair ⟨a, b⟩ of integers read a/b: a measures of leaves to b measures of water (b ≠ 0). */
export interface RatPair {
  readonly a: number;
  readonly b: number;
}

/** Greatest common divisor of |x| and |y| (gcd(0, 0) = 0). */
export const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));

/** A pair may stand for a fraction only when its second component is not 0. */
export const isPair = ({ b }: RatPair) => b !== 0;

/** ⟨a, b⟩ ∽ ⟨c, d⟩ iff a × d = b × c. */
export const sameRatio = ({ a, b }: RatPair, q: RatPair) => a * q.b === b * q.a;

/** The class's simplest member: positive second component, no common factor (0 becomes ⟨0, 1⟩). */
export function simplest(p: RatPair): RatPair {
  const g = gcd(p.a, p.b) || 1;
  const s = p.b < 0 ? -1 : 1;
  return { a: (s * p.a) / g + 0, b: (s * p.b) / g };
}

/** Another member of the same class: both components times k (k ≠ 0). */
export const scaled = ({ a, b }: RatPair, k: number): RatPair => ({ a: a * k, b: b * k });

/** [a, b] + [c, d] = [ad + bc, bd]. */
export const addPairs = ({ a, b }: RatPair, q: RatPair): RatPair => ({ a: a * q.b + b * q.a, b: b * q.b });

/** [a, b] × [c, d] = [ac, bd]. */
export const mulPairs = ({ a, b }: RatPair, q: RatPair): RatPair => ({ a: a * q.a, b: b * q.b });

/** −[a, b] = [−a, b], so s − r = s + (−r) = [cb − da, db]. */
export const subPairs = (s: RatPair, { a, b }: RatPair): RatPair => addPairs(s, { a: -a, b });

/** The same class written with a positive second component: ⟨−n, −m⟩ when m < 0 (it is ∽ ⟨n, m⟩). */
export const positiveBelow = (p: RatPair): RatPair => (p.b < 0 ? { a: -p.a + 0, b: -p.b } : p);

/** r ≤ s iff s − r = [i, j] for some i ∈ ℕ and 0 ≠ j ∈ ℕ. */
export const leq = (r: RatPair, s: RatPair) => positiveBelow(subPairs(s, r)).a >= 0;

/** The embedding i ↦ i_ℚ = [i, 1]. */
export const embed = (i: number): RatPair => ({ a: i, b: 1 });

/** A rectangular window of ℤ × ℤ, both ends included. */
export interface RatWindow {
  readonly min: number;
  readonly max: number;
}

/** Every lattice point of the window, row by row; the b = 0 points are included (they are drawn as forbidden). */
export const windowPoints = ({ max, min }: RatWindow): RatPair[] =>
  flatMap(range(max, min - 1, -1), (b) => map(range(min, max + 1), (a) => ({ a, b })));

/** The members of p's class inside the window, ordered along the line from the lower left to the upper right. */
export const classIn = (p: RatPair, w: RatWindow): RatPair[] =>
  sortBy(filter(windowPoints(w), (q) => isPair(q) && sameRatio(p, q)), ["b", "a"]);

/** Strength of a positive blend as a share in (0, 1): a/(a + b). */
export const strength = (p: RatPair) => {
  const s = simplest(p);
  return s.a / Math.max(1, s.a + s.b);
};

/** A number written with a true minus sign. */
export const writeNum = (v: number) => (v < 0 ? `−${-v}` : String(v));

/** A number as a factor in a product: negative numbers in brackets, e.g. 3 × (−2). */
export const factor = (v: number) => (v < 0 ? `(${writeNum(v)})` : writeNum(v));

/** A key naming a class (its simplest member), e.g. "3/2". */
export const classKey = (p: RatPair) => {
  const s = simplest(p);
  return `${s.a}/${s.b}`;
};
