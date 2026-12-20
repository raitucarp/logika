import { constant, map, split, toNumber } from "lodash-es";
import { match } from "ts-pattern";
import type { Count, Rule } from "./types";

/**
 * Pure arithmetic of the jalur. Under the skip rule rower ⟨n, m⟩ sits in
 * seat 2ⁿ(2m + 1): clan n is the number of halvings until the seat number is
 * odd, and the odd number left is 2m + 1. Codes count from 0, so the code is
 * h(n, m) = 2ⁿ(2m + 1) − 1. Under the two-three rule ⟨n, m⟩ sits in 2ⁿ·3ᵐ;
 * a seat whose odd part is not a power of 3 stays empty.
 */

export type Pair = [number, number];

export const pairId = (clanNumber: number, rowerNumber: number) => `${clanNumber},${rowerNumber}`;
export const parse = (id: string): Pair => {
  const [clanNumber, rowerNumber] = map(split(id, ","), toNumber);
  return [clanNumber ?? 0, rowerNumber ?? 0];
};

/** How many times s can be halved (the power of 2 in s). */
export const exponentOfTwo = (number: number): number =>
  number > 0 && number % 2 === 0 ? 1 + exponentOfTwo(number / 2) : 0;
/** How many times s can be divided by 3. */
export const exponentOfThree = (number: number): number =>
  number > 0 && number % 3 === 0 ? 1 + exponentOfThree(number / 3) : 0;
/** The odd number left after halving s as often as possible. */
export const oddOf = (number: number) => number / 2 ** exponentOfTwo(number);
/** s, s/2, s/4, … down to the odd number. */
export const halves = (number: number): number[] =>
  number > 0 && number % 2 === 0 ? [number, ...halves(number / 2)] : [number];
/** s, s/3, … while it divides by 3. */
export const thirds = (number: number): number[] =>
  number > 0 && number % 3 === 0 ? [number, ...thirds(number / 3)] : [number];

export const seatOf = (rule: Rule, clanNumber: number, rowerNumber: number) =>
  match(rule)
    .with("lompat", constant(2 ** clanNumber * (2 * rowerNumber + 1)))
    .with("duatiga", constant(2 ** clanNumber * 3 ** rowerNumber))
    .exhaustive();

/** Who sits in seat s (null: the seat stays empty). */
export function rowerAt(rule: Rule, seat: number): Pair | null {
  if (!(seat >= 1) || !Number.isInteger(seat)) return null;
  const clanNumber = exponentOfTwo(seat);
  const odd = oddOf(seat);
  const whenLompat = (): Pair => [clanNumber, (odd - 1) / 2];
  const whenDuatiga = (): Pair | null =>
    odd === 3 ** exponentOfThree(odd) ? [clanNumber, exponentOfThree(odd)] : null;
  return match(rule).with("lompat", whenLompat).with("duatiga", whenDuatiga).exhaustive();
}

export const toSeat = (count: Count, x: number) => (count === "kode" ? x + 1 : x);
export const fromSeat = (count: Count, seat: number) => (count === "kode" ? seat - 1 : seat);

/** A seat the player chose for a boarding rower. */
export type SeatVerdict = "ok" | "taken" | "skip" | "owned" | "none";

/**
 * Judges a seat for rower `id`. A filled seat is taken (one seat, one
 * rower); under the skip rule an empty seat with more halvings than the
 * clan is a seat to skip, kept for a later clan.
 */
export function judgeSeat(rule: Rule, isFormula: boolean, id: string, seat: number, isOccupied: boolean): SeatVerdict {
  const [clanNumber, rowerNumber] = parse(id);
  if (isOccupied) return "taken";
  if (seat === seatOf(rule, clanNumber, rowerNumber)) return "ok";
  if (rule === "lompat" && !isFormula && exponentOfTwo(seat) > clanNumber) return "skip";
  return rowerAt(rule, seat) ? "owned" : "none";
}

/** An answer to "who sits there?": a rower id, or "kosong". */
export type WhoVerdict = "ok" | "notEmpty" | "isEmpty" | "shift" | "odd" | "wrong";

export function judgeWho(rule: Rule, count: Count, x: number, pick: string): WhoVerdict {
  const seat = toSeat(count, x);
  const want = rowerAt(rule, seat);
  if (pick === "kosong") return want ? "notEmpty" : "ok";
  if (!want) return "isEmpty";
  if (pick === pairId(...want)) return "ok";
  const asSeat = rowerAt(rule, x);
  if (count === "kode" && asSeat && pick === pairId(...asSeat)) return "shift";
  if (rule === "lompat" && pick === pairId(want[0], oddOf(seat))) return "odd";
  return "wrong";
}

/** An answer to "which seat (code)?": the typed number. */
export type NumberVerdict = "ok" | "shiftUp" | "shiftDown" | "wrong";

export function judgeNumber(rule: Rule, count: Count, id: string, enteredNumber: number): NumberVerdict {
  const want = fromSeat(count, seatOf(rule, ...parse(id)));
  if (enteredNumber === want) return "ok";
  if (count === "kode" && enteredNumber === want + 1) return "shiftUp";
  if (count === "kursi" && enteredNumber === want - 1) return "shiftDown";
  return "wrong";
}

/** Share of the course a call may drift before it is answered. */
export const DRIFT = 0.55;

/** The jalur drifts slowly inside the stretch of the open call; only an answer completes it. */
export function drift(progress: number, call: number, calls: number, quick: number, deltaSeconds: number) {
  const cap = (call + DRIFT) / calls;
  return progress >= cap ? progress : Math.min(cap, progress + (DRIFT / calls / quick) * deltaSeconds);
}

interface BlemishOfInput {
  readonly mistakes: number;
  readonly slow: number;
  readonly over: number;
}

/** Blemishes: each mistake counts twice, each slow answer once, a race over par once. */
export const blemishOf = ({ mistakes, slow, over }: BlemishOfInput) => 2 * mistakes + slow + over;

export const starsFor = (blemish: number): 1 | 2 | 3 =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish === 0), constant(3))
    .when(constant(blemish <= 3), constant(2))
    .otherwise(constant(1));
