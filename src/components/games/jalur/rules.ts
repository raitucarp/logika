import { map, split, toNumber } from "lodash-es";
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

export const pairId = (n: number, m: number) => `${n},${m}`;
export const parse = (id: string): Pair => {
  const [n, m] = map(split(id, ","), toNumber);
  return [n ?? 0, m ?? 0];
};

/** How many times s can be halved (the power of 2 in s). */
export const v2 = (s: number): number => (s > 0 && s % 2 === 0 ? 1 + v2(s / 2) : 0);
/** How many times s can be divided by 3. */
export const v3 = (s: number): number => (s > 0 && s % 3 === 0 ? 1 + v3(s / 3) : 0);
/** The odd number left after halving s as often as possible. */
export const oddOf = (s: number) => s / 2 ** v2(s);
/** s, s/2, s/4, … down to the odd number. */
export const halves = (s: number): number[] => (s > 0 && s % 2 === 0 ? [s, ...halves(s / 2)] : [s]);
/** s, s/3, … while it divides by 3. */
export const thirds = (s: number): number[] => (s > 0 && s % 3 === 0 ? [s, ...thirds(s / 3)] : [s]);

export const seatOf = (rule: Rule, n: number, m: number) =>
  match(rule)
    .with("lompat", () => 2 ** n * (2 * m + 1))
    .with("duatiga", () => 2 ** n * 3 ** m)
    .exhaustive();

/** Who sits in seat s (null: the seat stays empty). */
export function rowerAt(rule: Rule, s: number): Pair | null {
  if (!(s >= 1) || !Number.isInteger(s)) return null;
  const n = v2(s);
  const odd = oddOf(s);
  return match(rule)
    .with("lompat", (): Pair => [n, (odd - 1) / 2])
    .with("duatiga", (): Pair | null => (odd === 3 ** v3(odd) ? [n, v3(odd)] : null))
    .exhaustive();
}

export const toSeat = (count: Count, x: number) => (count === "kode" ? x + 1 : x);
export const fromSeat = (count: Count, s: number) => (count === "kode" ? s - 1 : s);

/** A seat the player chose for a boarding rower. */
export type SeatVerdict = "ok" | "taken" | "skip" | "owned" | "none";

/**
 * Judges a seat for rower `id`. A filled seat is taken (one seat, one
 * rower); under the skip rule an empty seat with more halvings than the
 * clan is a seat to skip, kept for a later clan.
 */
export function judgeSeat(rule: Rule, isFormula: boolean, id: string, s: number, isOccupied: boolean): SeatVerdict {
  const [n, m] = parse(id);
  if (isOccupied) return "taken";
  if (s === seatOf(rule, n, m)) return "ok";
  if (rule === "lompat" && !isFormula && v2(s) > n) return "skip";
  return rowerAt(rule, s) ? "owned" : "none";
}

/** An answer to "who sits there?": a rower id, or "kosong". */
export type WhoVerdict = "ok" | "notEmpty" | "isEmpty" | "shift" | "odd" | "wrong";

export function judgeWho(rule: Rule, count: Count, x: number, pick: string): WhoVerdict {
  const s = toSeat(count, x);
  const want = rowerAt(rule, s);
  if (pick === "kosong") return want ? "notEmpty" : "ok";
  if (!want) return "isEmpty";
  if (pick === pairId(...want)) return "ok";
  const asSeat = rowerAt(rule, x);
  if (count === "kode" && asSeat && pick === pairId(...asSeat)) return "shift";
  if (rule === "lompat" && pick === pairId(want[0], oddOf(s))) return "odd";
  return "wrong";
}

/** An answer to "which seat (code)?": the typed number. */
export type NumberVerdict = "ok" | "shiftUp" | "shiftDown" | "wrong";

export function judgeNumber(rule: Rule, count: Count, id: string, v: number): NumberVerdict {
  const want = fromSeat(count, seatOf(rule, ...parse(id)));
  if (v === want) return "ok";
  if (count === "kode" && v === want + 1) return "shiftUp";
  if (count === "kursi" && v === want - 1) return "shiftDown";
  return "wrong";
}

/** Share of the course a call may drift before it is answered. */
export const DRIFT = 0.55;

/** The jalur drifts slowly inside the stretch of the open call; only an answer completes it. */
export function drift(p: number, call: number, calls: number, quick: number, deltaSeconds: number) {
  const cap = (call + DRIFT) / calls;
  return p >= cap ? p : Math.min(cap, p + (DRIFT / calls / quick) * deltaSeconds);
}

/** Blemishes: each mistake counts twice, each slow answer once, a race over par once. */
export const blemishOf = ({ mistakes, slow, over }: { readonly mistakes: number; readonly slow: number; readonly over: number }) => 2 * mistakes + slow + over;

export const starsFor = (blemish: number): 1 | 2 | 3 => match(blemish)
  .returnType<1 | 2 | 3>()
  .when(() => blemish === 0, () => 3)
  .when(() => blemish <= 3, () => 2)
  .otherwise(() => 1);
