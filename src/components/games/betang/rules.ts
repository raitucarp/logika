import { filter, flatMap, includes, map, range, some, sortBy, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { ListRule, Target } from "./types";

/**
 * Pure rules about doors: who is invited (membership in the target set),
 * the doors a finished run is checked against, and the ready calling lists
 * f(1), f(2), … Lists are numbered from turn 1, as in the formal
 * definition (a surjection from the positive integers).
 */

const isSquare = (x: number) => x >= 1 && Math.round(Math.sqrt(x)) ** 2 === x;

/** Is door x invited in this round? */
export const member = (t: Target, x: number): boolean =>
  match(t)
    .with({ kind: "from" }, (s) => x >= s.from)
    .with({ kind: "all" }, (s) => !includes(s.except ?? [], x))
    .with({ kind: "step" }, (s) => x >= s.from && (x - s.from) % s.step === 0)
    .with({ kind: "square" }, (s) => isSquare(x) || (!!s.both && (x === 0 || isSquare(-x))))
    .with({ kind: "mult" }, (s) => x > 0 && some(s.of, (k) => x % k === 0))
    .with({ kind: "set" }, (s) => includes(s.items, x))
    .exhaustive();

/** Is the invited set finite (then a calling list may end)? */
export const finiteTarget = (t: Target) => t.kind === "set";

/** Does the target reach both wings of the betang? */
export const bothWings = (t: Target) => some(checkDoors(t), (x) => x < 0) && some(checkDoors(t), (x) => x > 0);

/**
 * The invited doors a run is checked against, nearest the staircase first.
 * (The list is long enough that a program missing none of them has the
 * right pattern; the toasts explain the general reason, never the check.)
 */
export function checkDoors(t: Target): number[] {
  const all = match(t)
    .with({ kind: "from" }, (s) => range(s.from, s.from + 21))
    .with({ kind: "all" }, (s) => filter(range(-12, 13), (x) => !includes(s.except ?? [], x)))
    .with({ kind: "step" }, (s) => map(range(13), (k) => s.from + k * s.step))
    .with({ kind: "square" }, (s) => flatMap(range(0, 11), (k) => (s.both ? [k * k, -k * k] : k ? [k * k] : [])))
    .with({ kind: "mult" }, (s) => filter(range(1, 37), (x) => member(s, x)))
    .with({ kind: "set" }, (s) => s.items)
    .exhaustive();
  return sortBy(uniq(all), [(x) => Math.abs(x), (x) => -x]);
}

/** Triangular number T(k) = 1 + 2 + … + k. */
const tri = (k: number) => (k * (k + 1)) / 2;

/** The n-th entry (n ≥ 1) of a ready calling list. */
export const listAt = (rule: ListRule, n: number): number =>
  match(rule)
    .with({ kind: "linear" }, (r) => r.a * n + r.b)
    .with({ kind: "restart" }, () => {
      const k = Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2);
      return n - tri(k - 1);
    })
    .with({ kind: "cycle" }, (r) => r.items[(n - 1) % r.items.length] ?? 0)
    .exhaustive();

/** The first entries of a list (for notes and the board). */
export const listHead = (rule: ListRule, count: number) => map(range(1, count + 1), (n) => listAt(rule, n));

/** Door number as written on the house: a true minus sign for the left wing. */
export const doorText = (x: number) => (x < 0 ? `−${-x}` : String(x));

/** Turns whose door was already called earlier in the list (wasted calls). */
export const repeatsIn = (calls: (number | null)[]) =>
  filter(calls, (c, i) => c !== null && includes(calls.slice(0, i), c)).length;
