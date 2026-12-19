import { filter, find, flatMap, last, map, range, size, takeWhile } from "lodash-es";
import { match } from "ts-pattern";
import type { PalRower } from "@/data/schema/pairing-alt-lab";

/** Seat of rower m of clan n (seats counted from 1 at the bow): 2ⁿ(2m + 1). */
export const seatOf = ({ n, m }: PalRower) => 2 ** n * (2 * m + 1);

/** The alternative pairing function h(n, m) = 2ⁿ(2m + 1) − 1, which starts at 0. */
export const codeOf = (p: PalRower) => seatOf(p) - 1;

/** The injective (not surjective) code j(n, m) = 2ⁿ · 3ᵐ. */
export const jOf = ({ n, m }: PalRower) => 2 ** n * 3 ** m;

/** How often a number can be halved (its factor 2ⁿ), and what is left. */
const peel = (x: number, p: number): { k: number; rest: number } =>
  x > 0 && x % p === 0 ? (({ k, rest }) => ({ k: k + 1, rest }))(peel(x / p, p)) : { k: 0, rest: x };

/** Halving a seat until it is odd: the chain seat, seat/2, …, odd. Its length − 1 is n, the odd end is 2m + 1. */
export const halvings = (seat: number): number[] =>
  seat % 2 === 0 && seat > 0 ? [seat, ...halvings(seat / 2)] : [seat];

/** Reads a seat (≥ 1) back into its rower ⟨n, m⟩. */
export const rowerAt = (seat: number): PalRower => {
  const { k, rest } = peel(seat, 2);
  return { n: k, m: (rest - 1) / 2 };
};

/** Every number of reading a seat back, for the readouts. */
export const splitSteps = (seat: number) => {
  const chain = halvings(seat);
  const odd = last(chain) ?? seat;
  const { n, m } = rowerAt(seat);
  return { chain, odd, n, m, pow: 2 ** n, code: seat - 1 };
};

/** j's partial inverse: the pair ⟨a, b⟩ with 2ᵃ3ᵇ = k, or null when k has any other prime factor. */
export const jInverse = (k: number): PalRower | null => {
  const two = peel(k, 2);
  const three = peel(two.rest, 3);
  return k >= 1 && three.rest === 1 ? { n: two.k, m: three.k } : null;
};

/** The part of k that j cannot explain (k with every 2 and 3 divided out). */
export const strangerOf = (k: number) => peel(peel(k, 2).rest, 3).rest;

/** One rower taking a seat while the canoe fills: `order` counts placements from 0. */
export interface PalPlacement extends PalRower {
  readonly seat: number;
  readonly order: number;
  /** Which empty seat (1st, 3rd, 5th, …) of those left when the clan began. */
  readonly slot: number;
}

/** Clan n takes the 1st, 3rd, 5th, … of the seats still empty; the 2nd, 4th, … are left for the clans after it. */
const fillFrom = (empty: number[], n: number): Omit<PalPlacement, "order">[] =>
  size(empty) === 0
    ? []
    : [
        ...map(filter(empty, (_, i) => i % 2 === 0), (seat, m) => ({ n, m, seat, slot: 2 * m + 1 })),
        ...fillFrom(filter(empty, (_, i) => i % 2 === 1), n + 1),
      ];

/** The whole filling of seats 1 … total, clan by clan, exactly as Atuk Umar seats them. */
export const fillPlan = (total: number): PalPlacement[] =>
  map(fillFrom(range(1, total + 1), 0), (p, order) => ({ ...p, order }));

/** How many placements finish the clan of placement k (to jump a whole clan forward). */
export const clanEnd = (plan: PalPlacement[], k: number) => {
  const clan = plan[k]?.n;
  return clan === undefined ? size(plan) : size(takeWhile(plan, ({ n }) => n <= clan));
};

/** Seats of clan n among 1 … total: every 2ⁿ × odd number. */
export const clanSeats = (n: number, total: number) =>
  filter(map(range(0, total), (m) => seatOf({ n, m })), (s) => s <= total);

/** The highest clan with a seat among 1 … total. */
export const topClan = (total: number) => Math.floor(Math.log2(Math.max(1, total)));

/** The rowers who find a seat under j among seats 1 … total, and the seats j leaves empty. */
export const jSeating = (total: number) => {
  const seats = range(1, total + 1);
  const held = flatMap(seats, (s) => {
    const p = jInverse(s);
    return p ? [{ ...p, seat: s }] : [];
  });
  return { held, empty: filter(seats, (s) => jInverse(s) === null) };
};

/** The rower sitting at a seat under the chosen code (h fills every seat, j leaves gaps). */
export const sitterAt = (mode: "h" | "j", seat: number): PalRower | null =>
  match(mode)
    .with("h", () => rowerAt(seat))
    .with("j", () => jInverse(seat))
    .exhaustive();

/** A seat plan row: the rower whose seat it is, or nothing. */
export const placedAt = (plan: PalPlacement[], count: number, seat: number) =>
  find(plan, (p) => p.seat === seat && p.order < count) ?? null;
