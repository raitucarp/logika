import { every, filter, find, map, minBy, range, some, sum } from "lodash-es";
import { match } from "ts-pattern";
import { add, cmp, half, le, lt, mul, parse, pow, q, sub, toNum, type Q } from "./rat";
import { limitOf, sameNote, strAt } from "./seq";
import type { BisectStep, MixStep, Str, ToneSet } from "./types";

/** Pure rules of the workshop: bisection tests, Stevin's digits, notes and their order, and stars. */

/** The midpoint test of the completeness proof against the set S. */
export interface Test {
  /** Every member of S lies at or below a: the upper peg may come down to a. */
  allBelow: boolean;
  /** Some member of S lies at or above a: the lower peg may come up to a. */
  someAbove: boolean;
}

export function testMid(set: ToneSet, a: Q): Test {
  return match(set)
    .with({ kind: "tones" }, (s) => {
      const tones = map(s.tones, parse);
      return { allBelow: every(tones, (t) => le(t, a)), someAbove: some(tones, (t) => le(a, t)) };
    })
    .with({ kind: "sq" }, (s) => {
      // S = {x : x·x < r}: a is above all of S exactly when a ≥ 0 and a·a ≥ r.
      const above = cmp(a, q(0)) >= 0 && le(q(s.r), mul(a, a));
      return { allBelow: above, someAbove: !above };
    })
    .exhaustive();
}

/** One bisection turn: the new pegs after testing the midpoint. */
export function bisectTurn(set: ToneSet, f: Q, g: Q) {
  const a = half(f, g);
  const t = testMid(set, a);
  return { a, t, f: t.allBelow ? a : f, g: t.someAbove ? a : g };
}

/** How many tests bring the gap below ε (fewer when the pegs meet exactly). */
export function bisectNeed(step: BisectStep): number {
  const eps = parse(step.eps);
  const run = (f: Q, g: Q, k: number): number => (lt(sub(f, g), eps) || k > 60 ? k : ((t) => run(t.f, t.g, k + 1))(bisectTurn(step.set, f, g)));
  return run(parse(step.p), parse(step.q), 0);
}

/** Stevin: the candidate x + d/10^k, and whether it is still below the note √r (x·x < r). */
export const candidate = (x: Q, d: number, k: number) => add(x, q(d, BigInt(10) ** BigInt(k)));
export const below = (c: Q, r: number) => lt(mul(c, c), q(r));
/** The right digit: the largest whose candidate is still below. */
export const rightDigit = (x: Q, k: number, r: number) => find(range(9, -1, -1), (d) => below(candidate(x, d, k), r)) ?? 0;

export type SignClass = "pos" | "zero" | "neg";

/** A difference is positive when it is not 0 as a note and eventually stays above 0. */
export function signOf(s: Str): SignClass {
  const v = limitOf(s.seq);
  return sameNote(v, 0) ? "zero" : v > 0 ? "pos" : "neg";
}

/** Do the first turns all lie above 0 (the trap of a difference that only tends to 0)? */
export const allAbove = (s: Str, turns: number) => every(range(turns), (n) => cmp(strAt(s, n), q(0)) > 0);

/** The lowest string not yet hung (the next one in order). */
export const lowestLeft = (strings: Str[], hung: string[]) =>
  minBy(filter(strings, (s) => !hung.includes(s.id)), (s) => limitOf(s.seq));

/** Turn by turn sum or product of two strings. */
export const mixAt = (op: MixStep["op"], x: Str, y: Str, n: number) => (op === "add" ? add(strAt(x, n), strAt(y, n)) : mul(strAt(x, n), strAt(y, n)));

export const mixNote = (op: MixStep["op"], x: Str, y: Str) => (op === "add" ? limitOf(x.seq) + limitOf(y.seq) : limitOf(x.seq) * limitOf(y.seq));

export const mixHits = (step: MixStep, x: Str, y: Str) => sameNote(mixNote(step.op, x, y), toNum(parse(step.target)));

/** Every pair of different strings whose mix settles on the target (for the solver and hints). */
export const mixAnswers = (step: MixStep) =>
  filter(step.strings.flatMap((x, i) => step.strings.slice(i + 1).map((y) => [x, y] as const)), ([x, y]) => mixHits(step, x, y));

/** Stars from blemishes: mistakes plus turns beyond par. */
export const starsFor = (blemish: number): 1 | 2 | 3 => (blemish <= 0 ? 3 : blemish <= 2 ? 2 : 1);

export const overPar = (turns: number[], pars: number[], slack: number) =>
  Math.max(0, sum(turns.map((t, i) => Math.max(0, t - (pars[i] ?? 0)))) - slack);

/** 1/10^k, the band a Stevin decimal is guaranteed within after its k-th turn. */
export const tenth = (k: number) => pow(q(1, 10), k);
