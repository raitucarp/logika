import { filter, find, flatMap, last, map, range, size, takeWhile } from "lodash-es";
import { match } from "ts-pattern";
import type { PairingAlternativeRower } from "@/data/schema/pairing-alt-lab";

/** Seat of rower m of clan n (seats counted from 1 at the bow): 2ⁿ(2m + 1). */
export const seatOf = ({ first, second }: PairingAlternativeRower) => 2 ** first * (2 * second + 1);

/** The alternative pairing function h(n, m) = 2ⁿ(2m + 1) − 1, which starts at 0. */
export const codeOf = (rower: PairingAlternativeRower) => seatOf(rower) - 1;

/** The injective (not surjective) code j(n, m) = 2ⁿ · 3ᵐ. */
export const injectiveCode = ({ first, second }: PairingAlternativeRower) => 2 ** first * 3 ** second;

/** How often a number can be halved (its factor 2ⁿ), and what is left. */
const peel = (x: number, prime: number): { exponent: number; rest: number } =>
  x > 0 && x % prime === 0
    ? (({ exponent, rest }) => ({ exponent: exponent + 1, rest }))(peel(x / prime, prime))
    : { exponent: 0, rest: x };

/** Halving a seat until it is odd: the chain seat, seat/2, …, odd. Its length − 1 is n, the odd end is 2m + 1. */
export const halvings = (seat: number): number[] =>
  seat % 2 === 0 && seat > 0 ? [seat, ...halvings(seat / 2)] : [seat];

/** Reads a seat (≥ 1) back into its rower ⟨n, m⟩. */
export const rowerAt = (seat: number): PairingAlternativeRower => {
  const { exponent, rest } = peel(seat, 2);
  return { first: exponent, second: (rest - 1) / 2 };
};

/** Every number of reading a seat back, for the readouts. */
export const splitSteps = (seat: number) => {
  const chain = halvings(seat);
  const odd = last(chain) ?? seat;
  const { first, second } = rowerAt(seat);
  return { chain, odd, first, second, power: 2 ** first, code: seat - 1 };
};

/** j's partial inverse: the pair ⟨a, b⟩ with 2ᵃ3ᵇ = k, or null when k has any other prime factor. */
export const injectiveInverse = (code: number): PairingAlternativeRower | null => {
  const two = peel(code, 2);
  const three = peel(two.rest, 3);
  return code >= 1 && three.rest === 1 ? { first: two.exponent, second: three.exponent } : null;
};

/** The part of k that j cannot explain (k with every 2 and 3 divided out). */
export const strangerOf = (code: number) => peel(peel(code, 2).rest, 3).rest;

/** One rower taking a seat while the canoe fills: `order` counts placements from 0. */
export interface PairingAlternativePlacement extends PairingAlternativeRower {
  readonly seat: number;
  readonly order: number;
  /** Which empty seat (1st, 3rd, 5th, …) of those left when the clan began. */
  readonly slot: number;
}

const isAtEvenIndex = (_: number, index: number) => index % 2 === 0;
const isAtOddIndex = (_: number, index: number) => index % 2 === 1;

/** Clan n takes the 1st, 3rd, 5th, … of the seats still empty; the 2nd, 4th, … are left for the clans after it. */
const fillFrom = (empty: number[], clanNumber: number): Omit<PairingAlternativePlacement, "order">[] => {
  const placeRower = (seat: number, index: number) => ({ first: clanNumber, second: index, seat, slot: 2 * index + 1 });
  return size(empty) === 0
    ? []
    : [...map(filter(empty, isAtEvenIndex), placeRower), ...fillFrom(filter(empty, isAtOddIndex), clanNumber + 1)];
};

const numberPlacement = (placement: Omit<PairingAlternativePlacement, "order">, order: number) => ({
  ...placement,
  order,
});

/** The whole filling of seats 1 … total, clan by clan, exactly as Atuk Umar seats them. */
export const fillPlan = (total: number): PairingAlternativePlacement[] =>
  map(fillFrom(range(1, total + 1), 0), numberPlacement);

/** How many placements finish the clan of placement k (to jump a whole clan forward). */
export const clanEnd = (plan: PairingAlternativePlacement[], placementIndex: number) => {
  const clan = plan[placementIndex]?.first;
  const isFirstBelowClan = ({ first }: PairingAlternativePlacement) => first <= clan;
  return clan === undefined ? size(plan) : size(takeWhile(plan, isFirstBelowClan));
};

/** Seats of clan n among 1 … total: every 2ⁿ × odd number. */
export const clanSeats = (clanNumber: number, total: number) => {
  const readSeat = (index: number) => seatOf({ first: clanNumber, second: index });
  const isSeatBelowTotal = (seat: number) => seat <= total;
  return filter(map(range(0, total), readSeat), isSeatBelowTotal);
};

/** The highest clan with a seat among 1 … total. */
export const topClan = (total: number) => Math.floor(Math.log2(Math.max(1, total)));

const findSeatHolder = (seat: number) => {
  const rower = injectiveInverse(seat);
  return rower ? [{ ...rower, seat }] : [];
};
const isMissingInjectiveInverse = (seat: number) => injectiveInverse(seat) === null;

/** The rowers who find a seat under j among seats 1 … total, and the seats j leaves empty. */
export const injectiveSeating = (total: number) => {
  const seats = range(1, total + 1);
  const held = flatMap(seats, findSeatHolder);
  return { held, empty: filter(seats, isMissingInjectiveInverse) };
};

type Mode = "h" | "j";

/** The rower sitting at a seat under the chosen code (h fills every seat, j leaves gaps). */
export const sitterAt = (mode: Mode, seat: number): PairingAlternativeRower | null => {
  const whenFillingEverySeat = () => rowerAt(seat);
  const whenLeavingGaps = () => injectiveInverse(seat);
  return match(mode).with("h", whenFillingEverySeat).with("j", whenLeavingGaps).exhaustive();
};

/** A seat plan row: the rower whose seat it is, or nothing. */
export const placedAt = (plan: PairingAlternativePlacement[], count: number, seat: number) => {
  const isSeatAndOrderBelowCount = (placement: PairingAlternativePlacement) =>
    placement.seat === seat && placement.order < count;
  return find(plan, isSeatAndOrderBelowCount) ?? null;
};
