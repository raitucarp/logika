import { every, filter, find, map, minBy, range, some, sum } from "lodash-es";
import { match } from "ts-pattern";
import { add, cmp, half, le, lt, mul, parse, pow, q, sub, toNum, type Q } from "./rat";
import { limitOf, sameNote, strAt } from "./seq";
import type { BisectStep, MixStep, Str, ToneSet } from "./types";

/** Pure rules of the workshop: bisection tests, Stevin's digits, notes and their order, and stars. */

/** The midpoint test of the completeness proof against the set S. */
export interface Test {
  /** Every member of S lies at or below a: the upper peg may come down to a. */
  readonly isAllBelow: boolean;
  /** Some member of S lies at or above a: the lower peg may come up to a. */
  readonly isSomeAbove: boolean;
}

export function testMid(set: ToneSet, rational: Q): Test {
  return match(set)
    .with({ kind: "tones" }, (s) => {
      const tones = map(s.tones, parse);
      return { isAllBelow: every(tones, (candidateRational) => le(candidateRational, rational)), isSomeAbove: some(tones, (candidateRational) => le(rational, candidateRational)) };
    })
    .with({ kind: "sq" }, ({ r }) => {
      // S = {x : x·x < r}: a is above all of S exactly when a ≥ 0 and a·a ≥ r.
      const isAbove = cmp(rational, q(0)) >= 0 && le(q(r), mul(rational, rational));
      return { isAllBelow: isAbove, isSomeAbove: !isAbove };
    })
    .exhaustive();
}

/** One bisection turn: the new pegs after testing the midpoint. */
export function bisectTurn(set: ToneSet, rational: Q, otherRational: Q) {
  const currentRational = half(rational, otherRational);
  const test = testMid(set, currentRational);
  return { a: currentRational, t: test, f: test.isAllBelow ? currentRational : rational, g: test.isSomeAbove ? currentRational : otherRational };
}

/** How many tests bring the gap below ε (fewer when the pegs meet exactly). */
export function bisectNeed(step: BisectStep): number {
  const { set, p, q } = step;
  const eps = parse(step.eps);
  const run = (rational: Q, otherRational: Q, k: number): number => (lt(sub(rational, otherRational), eps) || k > 60 ? k : (({ f, g }) => run(f, g, k + 1))(bisectTurn(set, rational, otherRational)));
  return run(parse(p), parse(q), 0);
}

/** Stevin: the candidate x + d/10^k, and whether it is still below the note √r (x·x < r). */
export const candidate = (rational: Q, d: number, k: number) => add(rational, q(d, BigInt(10) ** BigInt(k)));
export const below = (rational: Q, row: number) => lt(mul(rational, rational), q(row));
/** The right digit: the largest whose candidate is still below. */
export const rightDigit = (rational: Q, k: number, r: number) => find(range(9, -1, -1), (d) => below(candidate(rational, d, k), r)) ?? 0;

export type SignClass = "pos" | "zero" | "neg";

/** A difference is positive when it is not 0 as a note and eventually stays above 0. */
export function signOf(string: Str): SignClass {
  const limit = limitOf(string.seq);
  return match(limit)
    .when(() => sameNote(limit, 0), () => "zero" as const)
    .when(() => limit > 0, () => "pos" as const)
    .otherwise(() => "neg" as const);
}

/** Do the first turns all lie above 0 (the trap of a difference that only tends to 0)? */
export const allAbove = (string: Str, turns: number) => every(range(turns), (n) => cmp(strAt(string, n), q(0)) > 0);

/** The lowest string not yet hung (the next one in order). */
export const lowestLeft = (strings: Str[], hung: string[]) =>
  minBy(filter(strings, ({ id }) => !hung.includes(id)), ({ seq }) => limitOf(seq));

/** Turn by turn sum or product of two strings. */
export const mixAt = (op: MixStep["op"], string: Str, otherString: Str, n: number) => (op === "add" ? add(strAt(string, n), strAt(otherString, n)) : mul(strAt(string, n), strAt(otherString, n)));

export const mixNote = (op: MixStep["op"], { seq }: Str, otherString: Str) => (op === "add" ? limitOf(seq) + limitOf(otherString.seq) : limitOf(seq) * limitOf(otherString.seq));

export const mixHits = ({ op, target }: MixStep, string: Str, otherString: Str) => sameNote(mixNote(op, string, otherString), toNum(parse(target)));

/** Every pair of different strings whose mix settles on the target (for the solver and hints). */
export const mixAnswers = (step: MixStep) =>
  filter(step.strings.flatMap((string, index) => step.strings.slice(index + 1).map((otherString) => [string, otherString] as const)), ([x, y]) => mixHits(step, x, y));

/** Stars from blemishes: mistakes plus turns beyond par. */
export const starsFor = (blemish: number): 1 | 2 | 3 => match(blemish)
  .returnType<1 | 2 | 3>()
  .when(() => blemish <= 0, () => 3)
  .when(() => blemish <= 2, () => 2)
  .otherwise(() => 1);

export const overPar = (turns: number[], pars: number[], slack: number) =>
  Math.max(0, sum(turns.map((turn, index) => Math.max(0, turn - (pars[index] ?? 0)))) - slack);

/** 1/10^k, the band a Stevin decimal is guaranteed within after its k-th turn. */
export const tenth = (k: number) => pow(q(1, 10), k);
