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
export const member = (target: Target, x: number): boolean =>
  match(target)
    .with({ kind: "from" }, ({ from }) => x >= from)
    .with({ kind: "all" }, ({ except }) => !includes(except ?? [], x))
    .with({ kind: "step" }, ({ from, step }) => x >= from && (x - from) % step === 0)
    .with({ kind: "square" }, ({ both }) => isSquare(x) || (!!both && (x === 0 || isSquare(-x))))
    .with({ kind: "mult" }, ({ of }) => x > 0 && some(of, (k) => x % k === 0))
    .with({ kind: "set" }, ({ items }) => includes(items, x))
    .exhaustive();

/** Is the invited set finite (then a calling list may end)? */
export const finiteTarget = ({ kind }: Target) => kind === "set";

/** Does the target reach both wings of the betang? */
export const bothWings = (target: Target) => some(checkDoors(target), (x) => x < 0) && some(checkDoors(target), (x) => x > 0);

/**
 * The invited doors a run is checked against, nearest the staircase first.
 * (The list is long enough that a program missing none of them has the
 * right pattern; the toasts explain the general reason, never the check.)
 */
export function checkDoors(target: Target): number[] {
  const all = match(target)
    .with({ kind: "from" }, ({ from }) => range(from, from + 21))
    .with({ kind: "all" }, ({ except }) => filter(range(-12, 13), (x) => !includes(except ?? [], x)))
    .with({ kind: "step" }, ({ from, step }) => map(range(13), (index) => from + index * step))
    .with({ kind: "square" }, ({ both }) => flatMap(range(0, 11), (index) => match(both)
      .when(() => both, () => [index * index, -index * index])
      .when(() => index, () => [index * index])
      .otherwise(() => [])))
    .with({ kind: "mult" }, (s) => filter(range(1, 37), (x) => member(s, x)))
    .with({ kind: "set" }, ({ items }) => items)
    .exhaustive();
  return sortBy(uniq(all), [(x) => Math.abs(x), (x) => -x]);
}

/** Triangular number T(k) = 1 + 2 + … + k. */
const tri = (k: number) => (k * (k + 1)) / 2;

/** The n-th entry (n ≥ 1) of a ready calling list. */
export const listAt = (rule: ListRule, n: number): number =>
  match(rule)
    .with({ kind: "linear" }, ({ a, b }) => a * n + b)
    .with({ kind: "restart" }, () => {
      const k = Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2);
      return n - tri(k - 1);
    })
    .with({ kind: "cycle" }, ({ items }) => items[(n - 1) % items.length] ?? 0)
    .exhaustive();

/** The first entries of a list (for notes and the board). */
export const listHead = (rule: ListRule, count: number) => map(range(1, count + 1), (n) => listAt(rule, n));

/** Door number as written on the house: a true minus sign for the left wing. */
export const doorText = (x: number) => (x < 0 ? `−${-x}` : String(x));

/** Turns whose door was already called earlier in the list (wasted calls). */
export const repeatsIn = (calls: (number | null)[]) =>
  filter(calls, (call, index) => call !== null && includes(calls.slice(0, index), call)).length;
