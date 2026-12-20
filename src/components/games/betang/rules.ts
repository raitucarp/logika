import { constant, filter, flatMap, includes, map, range, some, sortBy, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { ListRule, Target } from "./types";
import type {
  IsFromDoorOnwardInput,
  IsListedDoorInput,
  IsMultipleDoorInput,
  IsNotExceptedInput,
  IsOnStepInput,
  IsSquareDoorInput,
  MultipleTarget,
  WhenLinearInput,
} from "./rules-types";

/**
 * Pure rules about doors: who is invited (membership in the target set),
 * the doors a finished run is checked against, and the ready calling lists
 * f(1), f(2), … Lists are numbered from turn 1, as in the formal
 * definition (a surjection from the positive integers).
 */

const isSquare = (x: number) => x >= 1 && Math.round(Math.sqrt(x)) ** 2 === x;

/** Is door x invited in this round? */
export const member = (target: Target, x: number): boolean => {
  const isFromDoorOnward = ({ from }: IsFromDoorOnwardInput) => x >= from;
  const isNotExcepted = ({ except }: IsNotExceptedInput) => !includes(except ?? [], x);
  const isOnStep = ({ from, step }: IsOnStepInput) => x >= from && (x - from) % step === 0;
  const isSquareDoor = ({ both }: IsSquareDoorInput) => isSquare(x) || (!!both && (x === 0 || isSquare(-x)));
  const isMultipleDoor = ({ of }: IsMultipleDoorInput) => {
    const isDivisibleBy = (divisor: number) => x % divisor === 0;
    return x > 0 && some(of, isDivisibleBy);
  };
  const isListedDoor = ({ items }: IsListedDoorInput) => includes(items, x);
  return match(target)
    .with({ kind: "from" }, isFromDoorOnward)
    .with({ kind: "all" }, isNotExcepted)
    .with({ kind: "step" }, isOnStep)
    .with({ kind: "square" }, isSquareDoor)
    .with({ kind: "mult" }, isMultipleDoor)
    .with({ kind: "set" }, isListedDoor)
    .exhaustive();
};

/** Is the invited set finite (then a calling list may end)? */
export const finiteTarget = ({ kind }: Target) => kind === "set";

const isXBelowZero = (x: number) => x < 0;
const isXAboveZero = (x: number) => x > 0;

/** Does the target reach both wings of the betang? */
export const bothWings = (target: Target) =>
  some(checkDoors(target), isXBelowZero) && some(checkDoors(target), isXAboveZero);

const listDoorsOnward = ({ from }: IsFromDoorOnwardInput) => range(from, from + 21);
const listUnexceptedDoors = ({ except }: IsNotExceptedInput) => {
  const isInvitedDoor = (x: number) => !includes(except ?? [], x);
  return filter(range(-12, 13), isInvitedDoor);
};
const listSteppedDoors = ({ from, step }: IsOnStepInput) => {
  const toSteppedDoor = (index: number) => from + index * step;
  return map(range(13), toSteppedDoor);
};
const otherwiseNoDoors = () => [];
const listSquareDoors = ({ both }: IsSquareDoorInput) => {
  const toSquareDoors = (index: number) => {
    const whenHasBoth = () => [index * index, -index * index];
    const whenHasIndex = () => [index * index];
    return match(both)
      .when(constant(both), whenHasBoth)
      .when(constant(index), whenHasIndex)
      .otherwise(otherwiseNoDoors);
  };
  return flatMap(range(0, 11), toSquareDoors);
};
const listMultipleDoors = (multipleTarget: MultipleTarget) => {
  const isMultipleMember = (x: number) => member(multipleTarget, x);
  return filter(range(1, 37), isMultipleMember);
};
const listGivenDoors = ({ items }: IsListedDoorInput) => items;
const measureStairDistance = (x: number) => Math.abs(x);
const readX = (x: number) => -x;

/**
 * The invited doors a run is checked against, nearest the staircase first.
 * (The list is long enough that a program missing none of them has the
 * right pattern; the toasts explain the general reason, never the check.)
 */
export function checkDoors(target: Target): number[] {
  const all = match(target)
    .with({ kind: "from" }, listDoorsOnward)
    .with({ kind: "all" }, listUnexceptedDoors)
    .with({ kind: "step" }, listSteppedDoors)
    .with({ kind: "square" }, listSquareDoors)
    .with({ kind: "mult" }, listMultipleDoors)
    .with({ kind: "set" }, listGivenDoors)
    .exhaustive();
  return sortBy(uniq(all), [measureStairDistance, readX]);
}

/** Triangular number T(k) = 1 + 2 + … + k. */
const triangle = (termCount: number) => (termCount * (termCount + 1)) / 2;

/** The n-th entry (n ≥ 1) of a ready calling list. */
export const listAt = (rule: ListRule, entryNumber: number): number => {
  const whenLinear = ({ slope, intercept }: WhenLinearInput) => slope * entryNumber + intercept;
  const whenRestart = () => {
    const blockNumber = Math.ceil((Math.sqrt(8 * entryNumber + 1) - 1) / 2);
    return entryNumber - triangle(blockNumber - 1);
  };
  const whenCycle = ({ items }: IsListedDoorInput) => items[(entryNumber - 1) % items.length] ?? 0;
  return match(rule)
    .with({ kind: "linear" }, whenLinear)
    .with({ kind: "restart" }, whenRestart)
    .with({ kind: "cycle" }, whenCycle)
    .exhaustive();
};

/** The first entries of a list (for notes and the board). */
export const listHead = (rule: ListRule, count: number) => {
  const listAtIndex = (index: number) => listAt(rule, index);
  return map(range(1, count + 1), listAtIndex);
};

/** Door number as written on the house: a true minus sign for the left wing. */
export const doorText = (x: number) => (x < 0 ? `−${-x}` : String(x));

/** Turns whose door was already called earlier in the list (wasted calls). */
export const repeatsIn = (calls: (number | null)[]) => {
  const isRepeatedCall = (call: number | null, index: number) => call !== null && includes(calls.slice(0, index), call);
  return filter(calls, isRepeatedCall).length;
};
