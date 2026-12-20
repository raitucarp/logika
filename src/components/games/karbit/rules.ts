import { constant, every, includes, range, some, times } from "lodash-es";
import { match } from "ts-pattern";
import type { PlaySource, Rule } from "./types";
import type {
  WhenBitInput,
  WhenDaftarInput,
  WhenHimpunanOrPolaInput,
  WhenKelipatanInput,
  WhenMulaiInput,
  WhenNilaiInput,
  WhenParsialInput,
  WhenPasanganInput,
} from "./rules-types";

/**
 * Pure rules of the cannon row. A set Z of positive integers is played as a
 * firing pattern f(Z): cannon n fires (1) iff n ∈ Z, otherwise it stays
 * silent (0). Every pattern s comes from the set {n : s(n) = 1}, so f is
 * surjective. Functions ℕ → ℕ and sequences fire where the value is not 0;
 * partial functions to {0} fire where they are defined. The diagonal
 * volley fires n iff row n of a list is silent at n.
 */

/** Beats of walking before the first cannon. */
export const COUNT_IN = 2;
/** Share of a beat a press may come early or late and still count for its cannon. */
export const GRACE = 0.3;
/** Slow mode walks at this share of the tempo. */
export const SLOW = 0.6;

const isPrime = (number: number) => {
  const isNotZero = (index: number) => number % index !== 0;
  return number > 1 && every(range(2, Math.floor(Math.sqrt(number)) + 1), isNotZero);
};

/** Does the rule hold number n (at place i of the row)? */
export const inRule = (rule: Rule, number: number, index: number): boolean => {
  const whenDaftar = ({ items }: WhenDaftarInput) => includes(items, number);
  const whenKelipatan = ({ divisor, remainder }: WhenKelipatanInput) =>
    number > 0 && number % divisor === (remainder ?? 0);
  const whenMulai = ({ lowerBound }: WhenMulaiInput) => number >= lowerBound;
  const whenKuadrat = () => number > 0 && Number.isInteger(Math.sqrt(number));
  const whenPrima = () => isPrime(number);
  const whenBit = ({ bits }: WhenBitInput) => bits[index % bits.length] === "1";
  return match(rule)
    .with({ kind: "daftar" }, whenDaftar)
    .with({ kind: "kelipatan" }, whenKelipatan)
    .with({ kind: "mulai" }, whenMulai)
    .with({ kind: "semua" }, constant(true))
    .with({ kind: "kosong" }, constant(false))
    .with({ kind: "kuadrat" }, whenKuadrat)
    .with({ kind: "prima" }, whenPrima)
    .with({ kind: "bit" }, whenBit)
    .exhaustive();
};

/** The pattern of a rule along a row of w cannons numbered from start. */
export const ruleBits = (rule: Rule, width: number, start: number) => {
  const createRuleBit = (index: number) => inRule(rule, start + index, index);
  return times(width, createRuleBit);
};

/**
 * Which cannons should fire in a volley. `list` holds the rules of the
 * list a diagonal volley flips (row i is read at place i).
 */
export function wantOf(source: PlaySource, width: number, start: number, list: Rule[]): boolean[] {
  const shouldCannonFire = (index: number) => {
    const cannonNumber = start + index;
    const whenHimpunanOrPola = ({ rule }: WhenHimpunanOrPolaInput) => inRule(rule, cannonNumber, index);
    const whenNilai = ({ values }: WhenNilaiInput) => (values[index] ?? 0) !== 0;
    const whenParsial = ({ values }: WhenParsialInput) => values[index] !== null && values[index] !== undefined;
    const whenPasangan = ({ pairs }: WhenPasanganInput) => {
      const isFirstOfOneAndSecondOfCannonNumber = ([first, second]: [number, number]) =>
        first === 1 && second === cannonNumber;
      return some(pairs, isFirstOfOneAndSecondOfCannonNumber);
    };
    const whenDiagonal = () => !(list[index] ? inRule(list[index], cannonNumber, index) : false);
    return match(source)
      .with({ kind: "himpunan" }, { kind: "pola" }, whenHimpunanOrPola)
      .with({ kind: "nilai" }, whenNilai)
      .with({ kind: "parsial" }, whenParsial)
      .with({ kind: "pasangan" }, whenPasangan)
      .with({ kind: "diagonal" }, whenDiagonal)
      .exhaustive();
  };
  return times(width, shouldCannonFire);
}

/**
 * The cannon a press at beat b fires, or null. Beat i (i ≤ b < i + 1)
 * belongs to cannon i; a press up to GRACE late still fires the cannon
 * before (when it should fire and the current one should not), and a press
 * up to GRACE early fires the next one in the same way. Fired cannons do not
 * fire twice.
 */
export function shotTarget(want: boolean[], fired: boolean[], beat: number): number | null {
  const width = want.length;
  const index = Math.floor(beat);
  const beatFraction = beat - index;
  const open = (index: number) => index >= 0 && index < width && !fired[index];
  const owed = (index: number) => open(index) && want[index];
  const free = (index: number) => !want[index] || fired[index];
  if (index >= width) return beat < width + GRACE && owed(width - 1) ? width - 1 : null;
  if (index < 0) return index === -1 && beatFraction > 1 - GRACE && owed(0) ? 0 : null;
  if (beatFraction < GRACE && owed(index - 1) && free(index)) return index - 1;
  if (beatFraction > 1 - GRACE && owed(index + 1) && free(index)) return index + 1;
  return open(index) ? index : null;
}

/** Cannon j is judged once the walk is GRACE past its beat. */
export const judgedBy = (index: number, beat: number) => beat >= index + 1 + GRACE;

/** The volley is over once the last cannon is judged. */
export const volleyOver = (width: number, beat: number) => judgedBy(width - 1, beat);

export interface Tally {
  readonly misfires: number;
  readonly misses: number;
  readonly wrongJudge: number;
}

/** Blemishes: each misfire and missed cannon once, each wrong judgement twice. */
export const blemishOf = ({ misfires, misses, wrongJudge }: Tally) => misfires + misses + 2 * wrongJudge;

export const starsFor = (blemish: number, [three, two]: [number, number]) =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish <= three), constant(3))
    .when(constant(blemish <= two), constant(2))
    .otherwise(constant(1));
