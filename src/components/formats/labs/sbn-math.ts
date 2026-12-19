import { findIndex, isInteger, isNumber, map, range, sortBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { SbnFleet } from "@/data/schema/schroder-lab";
import { decode, zigzag } from "./pai-math";

/** A pair ⟨n, m⟩ of ℕ × ℕ. */
export interface SbnPair {
  readonly n: number;
  readonly m: number;
}

/** A boat (equally, its home berth): a number, or a pair for ℕ × ℕ. */
export type Elem = number | SbnPair;

export const isPair = (e: Elem): e is SbnPair => !isNumber(e);

/** A key that tells boats apart, e.g. "3" or "1,2". */
export const keyOf = (e: Elem) => (isPair(e) ? `${e.n},${e.m}` : String(e));

/** How a boat is written on the stage: 3, −2, ⟨1, 2⟩. */
export const nameOf = (e: Elem) =>
  match(e)
    .when(isPair, ({ n, m }) => `⟨${n},${m}⟩`)
    .with(P.number.negative(), (n) => `−${-n}`)
    .otherwise(String);

/** The same, as KaTeX for readouts. */
export const texOf = (e: Elem) => (isPair(e) ? `\\langle ${e.n}, ${e.m} \\rangle` : String(e));

export const sameElem = (a: Elem, b: Elem) => keyOf(a) === keyOf(b);

const isNat = (e: Elem): e is number => !isPair(e) && isInteger(e) && e >= 0;

/** Whether e is a boat of the fleet. */
export const has = ({ kind, size }: SbnFleet, e: Elem): boolean =>
  match(kind)
    .with("pairs", () => isPair(e) && isInteger(e.n) && isInteger(e.m) && e.n >= 0 && e.m >= 0)
    .with("int", () => !isPair(e) && isInteger(e))
    .with("nat", () => isNat(e))
    .with("pos", () => isNat(e) && e >= 1)
    .with("evens", () => isNat(e) && e % 2 === 0)
    .with("finite", () => isNat(e) && e >= 1 && e <= (size ?? 0))
    .exhaustive();

/** The i-th boat (from 0) in the fleet's own listing: 0, 1, −1, 2, −2, … for ℤ, zig-zag order for ℕ × ℕ. */
export const nth = ({ kind }: SbnFleet, i: number): Elem =>
  match(kind)
    .with("pairs", () => decode(i))
    .with("int", () => (i % 2 === 1 ? (i + 1) / 2 : -i / 2))
    .with("nat", () => i)
    .with("pos", "finite", () => i + 1)
    .with("evens", () => 2 * i)
    .exhaustive();

/** Where boat e stands in the fleet's listing (the inverse of `nth`); e must be a boat of the fleet. */
export const indexOf = ({ kind }: SbnFleet, e: Elem): number =>
  isPair(e)
    ? zigzag(e)
    : match(kind)
        .with("int", () => (e > 0 ? 2 * e - 1 : -2 * e))
        .with("pos", "finite", () => e - 1)
        .with("evens", () => e / 2)
        .otherwise(() => e);

export const isSmall = ({ kind }: SbnFleet) => kind === "finite";

/** How many boats are shown: the whole of a small fleet, else the first `window` of the listing. */
export const shownCount = (fleet: SbnFleet, window: number) => (isSmall(fleet) ? (fleet.size ?? 0) : window);

/** The boats shown of a fleet. */
export const shown = (fleet: SbnFleet, window: number): Elem[] => map(range(shownCount(fleet, window)), (i) => nth(fleet, i));

/** Whether boat e is among the boats shown. */
export const inView = (fleet: SbnFleet, window: number, e: Elem) => has(fleet, e) && indexOf(fleet, e) < shownCount(fleet, window);

/** The boats shown in the order they stand along the harbour: ℤ from small to large, every other fleet as listed. */
export const displayed = (fleet: SbnFleet, window: number): Elem[] =>
  fleet.kind === "int" ? sortBy(shown(fleet, window), (e) => (isPair(e) ? 0 : e)) : shown(fleet, window);

/** Where boat e stands along the harbour (0 = leftmost), or −1 if it is not shown. */
export const slotOf = (fleet: SbnFleet, window: number, e: Elem) => findIndex(displayed(fleet, window), (x) => sameElem(x, e));
