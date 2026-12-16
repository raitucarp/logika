import { find, map, range, sortBy, uniqBy } from "lodash-es";
import { match } from "ts-pattern";

/**
 * Exact arithmetic of every boat. An element is a pair of whole numbers:
 * [n, 1] for ℕ, ℤ, the even numbers, the zig-zag queue and clock numbers,
 * [in, out] for a slip of ℤ (the class [a, b]∼ means a − b), and
 * [num, den] for a fraction (den > 0). Nothing is rounded, so every verdict
 * the game gives is exact.
 */

export type El = readonly [number, number];

/**
 * "nat" ℕ, "int" ℤ, "even" the even integers, "zig" ℤ queued 0, −1, 1, −2, 2, …,
 * "mod" clock numbers 0 … n−1, "slip" ℤ as slips [a, b], "rat" ℚ as fractions,
 * "mediant" fractions added top-to-top and bottom-to-bottom.
 */
export type SysKind = "nat" | "int" | "even" | "zig" | "mod" | "slip" | "rat" | "mediant";

export interface Sys {
  kind: SysKind;
  /** The modulus of a clock boat. */
  n?: number;
  /** The element the crew calls "1", when it is not the usual one. */
  one?: string;
}

const MINUS = "−";
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const isPair = (s: Sys) => s.kind === "slip" || s.kind === "rat" || s.kind === "mediant";
const isFrac = (s: Sys) => s.kind === "rat" || s.kind === "mediant";
const wrap = (s: Sys, x: number) => (s.kind === "mod" ? (((x % (s.n ?? 1)) + (s.n ?? 1)) % (s.n ?? 1)) : x);
const signed = (x: number) => (x < 0 ? `${MINUS}${-x}` : String(x));

/** "3", "−2", "3,5" (a slip) or "2/4" (a fraction), as written in the level data. */
export function parseEl(text: string): El {
  const t = text.replace(new RegExp(MINUS, "g"), "-");
  const parts = t.split(/[,/]/).map(Number);
  return parts.length === 2 ? [parts[0], parts[1]] : [parts[0], 1];
}

/** A fraction with a positive bottom. */
const tidy = (e: El): El => (e[1] < 0 ? [-e[0], -e[1]] : e);

/** An element as written: slips and mediant fractions exactly as computed, ℚ in lowest terms. */
export function showEl(s: Sys, e: El): string {
  return match(s.kind)
    .with("slip", () => `[${e[0]},${e[1]}]`)
    .with("mediant", () => `${signed(e[0])}/${e[1]}`)
    .with("rat", () => {
      const g = gcd(e[0], e[1]) || 1;
      const [a, b] = tidy([e[0] / g, e[1] / g]);
      return b === 1 ? signed(a) : `${signed(a)}/${b}`;
    })
    .otherwise(() => signed(e[0]));
}

/** A cargo label exactly as the crew wrote it (a fraction keeps its unreduced form). */
export const showRaw = (s: Sys, e: El) => (isFrac(s) ? (e[1] === 1 ? signed(e[0]) : `${signed(e[0])}/${e[1]}`) : showEl(s, e));

export const add = (s: Sys, x: El, y: El): El =>
  match(s.kind)
    .with("slip", "mediant", (): El => [x[0] + y[0], x[1] + y[1]])
    .with("rat", (): El => [x[0] * y[1] + y[0] * x[1], x[1] * y[1]])
    .otherwise((): El => [wrap(s, x[0] + y[0]), 1]);

export const mul = (s: Sys, x: El, y: El): El =>
  match(s.kind)
    .with("slip", (): El => [x[0] * y[0] + x[1] * y[1], x[0] * y[1] + y[0] * x[1]])
    .with("rat", "mediant", (): El => [x[0] * y[0], x[1] * y[1]])
    .otherwise((): El => [wrap(s, x[0] * y[0]), 1]);

/** The same number (the same class for slips and fractions). */
export const same = (s: Sys, x: El, y: El) =>
  match(s.kind)
    .with("slip", () => x[0] + y[1] === y[0] + x[1])
    .with("rat", "mediant", () => x[0] * y[1] === y[0] * x[1])
    .otherwise(() => x[0] === y[0]);

/** The boat's order: the usual one, slips by a + d ≤ b + c, the zig-zag queue by size first. */
export const le = (s: Sys, x: El, y: El) =>
  match(s.kind)
    .with("slip", () => x[0] + y[1] <= x[1] + y[0])
    .with("rat", "mediant", () => x[0] * y[1] <= y[0] * x[1])
    .with("zig", () => Math.abs(x[0]) < Math.abs(y[0]) || (Math.abs(x[0]) === Math.abs(y[0]) && x[0] <= y[0]))
    .otherwise(() => x[0] <= y[0]);

export const lt = (s: Sys, x: El, y: El) => le(s, x, y) && !same(s, x, y);

export const zeroOf = (s: Sys): El => (s.kind === "slip" ? [0, 0] : [0, 1]);

/** The boat's "1" (the crew's claim when given, none for the even boat without a claim). */
export const oneOf = (s: Sys): El | null =>
  s.one !== undefined ? parseEl(s.one) : s.kind === "even" ? null : s.kind === "slip" ? [1, 0] : [1, 1];

/** A partner b with a + b = 0, or null when the boat has none. */
export const addInverse = (s: Sys, x: El): El | null =>
  match<SysKind, El | null>(s.kind)
    .with("nat", () => (x[0] === 0 ? zeroOf(s) : null))
    .with("slip", (): El => [x[1], x[0]])
    .with("rat", "mediant", (): El => [-x[0], x[1]])
    .otherwise((): El => [wrap(s, -x[0]), 1]);

/** A partner b with a × b = 1, or null when the boat has none. */
export const mulInverse = (s: Sys, x: El): El | null =>
  match<SysKind, El | null>(s.kind)
    .with("nat", () => (x[0] === 1 ? x : null))
    .with("int", "zig", () => (Math.abs(x[0]) === 1 ? x : null))
    .with("even", () => null)
    .with("mod", () => {
      const k = find(range(s.n ?? 1), (b) => wrap(s, x[0] * b) === 1);
      return k === undefined ? null : ([k, 1] as El);
    })
    .with("slip", () => (x[0] - x[1] === 1 ? ([1, 0] as El) : x[0] - x[1] === -1 ? ([0, 1] as El) : null))
    .with("rat", "mediant", () => (x[0] === 0 ? null : tidy([x[1], x[0]])))
    .exhaustive();

/** Every value a ⊙ b of a clock boat, in order (to show that 1 never comes up). */
export const allResults = (s: Sys, x: El, times: boolean) =>
  map(sortBy(uniqBy(map(range(s.n ?? 1), (b) => (times ? mul : add)(s, x, [b, 1])), 0), 0), (e) => showEl(s, e));

export const finite = (s: Sys) => s.kind === "mod";
export const pairKind = isPair;
