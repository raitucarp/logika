import { every, includes, range, some, times } from "lodash-es";
import { match } from "ts-pattern";
import type { PlaySource, Rule } from "./types";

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

const isPrime = (n: number) => n > 1 && every(range(2, Math.floor(Math.sqrt(n)) + 1), (d) => n % d !== 0);

/** Does the rule hold number n (at place i of the row)? */
export const inRule = (rule: Rule, n: number, index: number): boolean =>
  match(rule)
    .with({ kind: "daftar" }, ({ items }) => includes(items, n))
    .with({ kind: "kelipatan" }, ({ k, r }) => n > 0 && n % k === (r ?? 0))
    .with({ kind: "mulai" }, ({ k }) => n >= k)
    .with({ kind: "semua" }, () => true)
    .with({ kind: "kosong" }, () => false)
    .with({ kind: "kuadrat" }, () => n > 0 && Number.isInteger(Math.sqrt(n)))
    .with({ kind: "prima" }, () => isPrime(n))
    .with({ kind: "bit" }, ({ bits }) => bits[index % bits.length] === "1")
    .exhaustive();

/** The pattern of a rule along a row of w cannons numbered from start. */
export const ruleBits = (rule: Rule, width: number, start: number) => times(width, (index) => inRule(rule, start + index, index));

/**
 * Which cannons should fire in a volley. `list` holds the rules of the
 * list a diagonal volley flips (row i is read at place i).
 */
export function wantOf(source: PlaySource, width: number, start: number, list: Rule[]): boolean[] {
  return times(width, (index) => {
    const n = start + index;
    return match(source)
      .with({ kind: "himpunan" }, { kind: "pola" }, ({ rule }) => inRule(rule, n, index))
      .with({ kind: "nilai" }, ({ values }) => (values[index] ?? 0) !== 0)
      .with({ kind: "parsial" }, ({ values }) => values[index] !== null && values[index] !== undefined)
      .with({ kind: "pasangan" }, ({ pairs }) => some(pairs, ([a, b]) => a === 1 && b === n))
      .with({ kind: "diagonal" }, () => !(list[index] ? inRule(list[index], n, index) : false))
      .exhaustive();
  });
}

/**
 * The cannon a press at beat b fires, or null. Beat i (i ≤ b < i + 1)
 * belongs to cannon i; a press up to GRACE late still fires the cannon
 * before (when it should fire and the current one should not), and a press
 * up to GRACE early fires the next one in the same way. Fired cannons do not
 * fire twice.
 */
export function shotTarget(want: boolean[], fired: boolean[], b: number): number | null {
  const width = want.length;
  const i = Math.floor(b);
  const f = b - i;
  const open = (j: number) => j >= 0 && j < width && !fired[j];
  const owed = (j: number) => open(j) && want[j];
  const free = (j: number) => !want[j] || fired[j];
  if (i >= width) return b < width + GRACE && owed(width - 1) ? width - 1 : null;
  if (i < 0) return i === -1 && f > 1 - GRACE && owed(0) ? 0 : null;
  if (f < GRACE && owed(i - 1) && free(i)) return i - 1;
  if (f > 1 - GRACE && owed(i + 1) && free(i)) return i + 1;
  return open(i) ? i : null;
}

/** Cannon j is judged once the walk is GRACE past its beat. */
export const judgedBy = (j: number, b: number) => b >= j + 1 + GRACE;

/** The volley is over once the last cannon is judged. */
export const volleyOver = (width: number, b: number) => judgedBy(width - 1, b);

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
    .when(() => blemish <= three, () => 3)
    .when(() => blemish <= two, () => 2)
    .otherwise(() => 1);
