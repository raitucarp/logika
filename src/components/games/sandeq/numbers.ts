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
  readonly kind: SysKind;
  /** The modulus of a clock boat. */
  readonly n?: number;
  /** The element the crew calls "1", when it is not the usual one. */
  readonly one?: string;
}

const MINUS = "−";
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const isPair = ({ kind }: Sys) => kind === "slip" || kind === "rat" || kind === "mediant";
const isFrac = ({ kind }: Sys) => kind === "rat" || kind === "mediant";
const wrap = ({ kind, n }: Sys, x: number) => (kind === "mod" ? (((x % (n ?? 1)) + (n ?? 1)) % (n ?? 1)) : x);
const signed = (x: number) => (x < 0 ? `${MINUS}${-x}` : String(x));

/** "3", "−2", "3,5" (a slip) or "2/4" (a fraction), as written in the level data. */
export function parseEl(text: string): El {
  const t = text.replace(new RegExp(MINUS, "g"), "-");
  const parts = t.split(/[,/]/).map(Number);
  return parts.length === 2 ? [parts[0], parts[1]] : [parts[0], 1];
}

/** A fraction with a positive bottom. */
const tidy = (element: El): El => (element[1] < 0 ? [-element[0], -element[1]] : element);

/** An element as written: slips and mediant fractions exactly as computed, ℚ in lowest terms. */
export function showEl(system: Sys, element: El): string {
  return match(system.kind)
    .with("slip", () => `[${element[0]},${element[1]}]`)
    .with("mediant", () => `${signed(element[0])}/${element[1]}`)
    .with("rat", () => {
      const g = gcd(element[0], element[1]) || 1;
      const [a, b] = tidy([element[0] / g, element[1] / g]);
      return b === 1 ? signed(a) : `${signed(a)}/${b}`;
    })
    .otherwise(() => signed(element[0]));
}

/** A cargo label exactly as the crew wrote it (a fraction keeps its unreduced form). */
export const showRaw = (system: Sys, element: El) => match(system)
  .when(() => isFrac(system), () => element[1] === 1 ? signed(element[0]) : `${signed(element[0])}/${element[1]}`)
  .otherwise(() => showEl(system, element));

export const add = (system: Sys, element: El, otherElement: El): El =>
  match(system.kind)
    .with("slip", "mediant", (): El => [element[0] + otherElement[0], element[1] + otherElement[1]])
    .with("rat", (): El => [element[0] * otherElement[1] + otherElement[0] * element[1], element[1] * otherElement[1]])
    .otherwise((): El => [wrap(system, element[0] + otherElement[0]), 1]);

export const mul = (system: Sys, element: El, otherElement: El): El =>
  match(system.kind)
    .with("slip", (): El => [element[0] * otherElement[0] + element[1] * otherElement[1], element[0] * otherElement[1] + otherElement[0] * element[1]])
    .with("rat", "mediant", (): El => [element[0] * otherElement[0], element[1] * otherElement[1]])
    .otherwise((): El => [wrap(system, element[0] * otherElement[0]), 1]);

/** The same number (the same class for slips and fractions). */
export const same = ({ kind }: Sys, element: El, otherElement: El) =>
  match(kind)
    .with("slip", () => element[0] + otherElement[1] === otherElement[0] + element[1])
    .with("rat", "mediant", () => element[0] * otherElement[1] === otherElement[0] * element[1])
    .otherwise(() => element[0] === otherElement[0]);

/** The boat's order: the usual one, slips by a + d ≤ b + c, the zig-zag queue by size first. */
export const le = ({ kind }: Sys, element: El, otherElement: El) =>
  match(kind)
    .with("slip", () => element[0] + otherElement[1] <= element[1] + otherElement[0])
    .with("rat", "mediant", () => element[0] * otherElement[1] <= otherElement[0] * element[1])
    .with("zig", () => Math.abs(element[0]) < Math.abs(otherElement[0]) || (Math.abs(element[0]) === Math.abs(otherElement[0]) && element[0] <= otherElement[0]))
    .otherwise(() => element[0] <= otherElement[0]);

export const lt = (system: Sys, element: El, otherElement: El) => le(system, element, otherElement) && !same(system, element, otherElement);

export const zeroOf = ({ kind }: Sys): El => (kind === "slip" ? [0, 0] : [0, 1]);

/** The boat's "1" (the crew's claim when given, none for the even boat without a claim). */
export const oneOf = ({ one, kind }: Sys): El | null =>
  one !== undefined ? parseEl(one) : match(kind)
    .returnType<El | null>()
    .with("even", () => null)
    .with("slip", () => [1, 0])
    .otherwise(() => [1, 1]);

/** A partner b with a + b = 0, or null when the boat has none. */
export const addInverse = (system: Sys, element: El): El | null =>
  match<SysKind, El | null>(system.kind)
    .with("nat", () => (element[0] === 0 ? zeroOf(system) : null))
    .with("slip", (): El => [element[1], element[0]])
    .with("rat", "mediant", (): El => [-element[0], element[1]])
    .otherwise((): El => [wrap(system, -element[0]), 1]);

/** A partner b with a × b = 1, or null when the boat has none. */
export const mulInverse = (system: Sys, element: El): El | null =>
  match<SysKind, El | null>(system.kind)
    .with("nat", () => (element[0] === 1 ? element : null))
    .with("int", "zig", () => (Math.abs(element[0]) === 1 ? element : null))
    .with("even", () => null)
    .with("mod", () => {
      const k = find(range(system.n ?? 1), (b) => wrap(system, element[0] * b) === 1);
      return k === undefined ? null : ([k, 1]);
    })
    .with("slip", () => match(element)
      .when(() => element[0] - element[1] === 1, (): El => [1, 0])
      .when(() => element[0] - element[1] === -1, (): El => [0, 1])
      .otherwise(() => null))
    .with("rat", "mediant", () => (element[0] === 0 ? null : tidy([element[1], element[0]])))
    .exhaustive();

/** Every value a ⊙ b of a clock boat, in order (to show that 1 never comes up). */
export const allResults = (system: Sys, element: El, isTimes: boolean) =>
  map(sortBy(uniqBy(map(range(system.n ?? 1), (b) => (isTimes ? mul : add)(system, element, [b, 1])), 0), 0), (otherElement) => showEl(system, otherElement));

export const finite = ({ kind }: Sys) => kind === "mod";
export const pairKind = isPair;
