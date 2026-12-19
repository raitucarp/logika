import { every, filter, find, findIndex, max, min, sortBy, take, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { runProgram, type Call } from "./machine";
import { bothWings, checkDoors, finiteTarget, member, repeatsIn } from "./rules";
import type { ProgramRound, Start, TileSpec } from "./types";

/**
 * Judging a calling program, in the order the concept asks: a list must
 * have a beginning (no "last door"), must call somebody at every turn,
 * may call only invited families, and must reach every invited family at
 * some finite turn. One-to-one rounds also forbid calling a family twice.
 */

export const TURNS = 600;
/** Turns shown in the roll-call ribbon at most, and counted for wasted calls. */
export const SHOWN = 12;

export type Verdict =
  | { readonly kind: "ok"; readonly calls: number[]; readonly repeats: number; readonly hasEnded: boolean }
  | { readonly kind: "blank" }
  | { readonly kind: "last" }
  | { readonly kind: "mute" }
  | { readonly kind: "hush"; readonly turn: number }
  | { readonly kind: "outside"; readonly turn: number; readonly door: number }
  | { readonly kind: "repeat"; readonly turn: number; readonly first: number; readonly door: number }
  | { readonly kind: "drain"; readonly door: number; readonly list: string }
  | { readonly kind: "cycle"; readonly door: number; readonly doors: number[] }
  | { readonly kind: "ended"; readonly door: number; readonly count: number }
  | { readonly kind: "wing"; readonly door: number }
  | { readonly kind: "behind"; readonly door: number }
  | { readonly kind: "skip"; readonly door: number; readonly turn: number; readonly a: number; readonly b: number };

type Problem = Exclude<Verdict, { readonly kind: "ok" | "blank" | "last" | "mute" }>;

/** The earliest turn that breaks the list: an empty turn, an uninvited door, or (one-to-one rounds) a second call. */
function firstFault(programRound: ProgramRound, calls: Call[]): Problem | null {
  const seen = new Set<number>();
  const index = findIndex(calls, (call) => {
    const isBad = call === null || !member(programRound.target, call) || (!!programRound.once && seen.has(call));
    if (call !== null) seen.add(call);
    return isBad;
  });
  const c = calls[index];
  if (index < 0 || c === undefined) return null;
  if (c === null) return { kind: "hush", turn: index + 1 };
  if (!member(programRound.target, c)) return { kind: "outside", turn: index + 1, door: c };
  return { kind: "repeat", turn: index + 1, first: calls.indexOf(c) + 1, door: c };
}

/** Why an invited door is never reached. */
function missedWhy(programRound: ProgramRound, doors: number[], door: number, hasEnded: boolean, drained: string | null): Problem {
  const lo = min(doors) ?? 0;
  const hi = max(doors) ?? 0;
  if (drained) return { kind: "drain", door, list: drained };
  if (hasEnded) return { kind: "ended", door, count: doors.length };
  if (uniq(doors).length < 24) return { kind: "cycle", door, doors: sortBy(uniq(doors)) };
  const isOneWing = (door < 0 && every(doors, (door) => door >= 0)) || (door > 0 && every(doors, (door) => door <= 0));
  if (bothWings(programRound.target) && isOneWing) return { kind: "wing", door };
  if (door < lo || door > hi) return { kind: "behind", door };
  const index = findIndex(doors, (d, doorIndex) => doorIndex > 0 && (doors[doorIndex - 1] - door) * (d - door) < 0);
  return { kind: "skip", door, turn: index + 1, a: doors[index - 1] ?? lo, b: doors[index] ?? hi };
}

export function judgeProgram(programRound: ProgramRound, start: Start | null, tiles: TileSpec[]): Verdict {
  if (!tiles.length) return { kind: "blank" };
  if (start === "last") return { kind: "last" };
  const out = runProgram(programRound, start, tiles, TURNS);
  if (!out.calls.length) return { kind: "mute" };
  const fault = firstFault(programRound, out.calls);
  if (fault) return fault;
  const doors = filter(out.calls, (call): call is number => call !== null);
  const called = new Set(doors);
  const missing = find(checkDoors(programRound.target), (x) => !called.has(x));
  if (missing !== undefined) return missedWhy(programRound, doors, missing, out.hasEnded, out.drained);
  if (out.hasEnded && !finiteTarget(programRound.target)) return { kind: "ended", door: (max(doors) ?? 0) + 1, count: doors.length };
  return { kind: "ok", calls: take(doors, SHOWN), repeats: repeatsIn(take(doors, SHOWN)), hasEnded: out.hasEnded };
}

/**
 * Three answers to "at which turn is door x called?": the right one, the
 * door's own number (turn and door are easy to confuse) and a neighbour.
 */
export function askOptions(answer: number, door: number): number[] {
  const pool = filter(uniq([Math.abs(door), answer - 1, answer + 1, answer * 2, answer + 2]), (k) => k > 0 && k !== answer);
  return sortBy([answer, ...take(pool, 2)]);
}

/** Program tiles over par, plus one when calls were wasted on repeats that the round did not need. */
export const overOf = ({ par, repeatsOk }: ProgramRound, length: number, repeats: number) =>
  Math.max(0, length - par) + (repeats > 0 && !repeatsOk ? 1 : 0);

export const starsFor = (mistakes: number, over: number): 1 | 2 | 3 => match(mistakes)
  .returnType<1 | 2 | 3>()
  .when(() => mistakes === 0 && over === 0, () => 3)
  .when(() => mistakes <= 1 && over <= 2, () => 2)
  .otherwise(() => 1);
