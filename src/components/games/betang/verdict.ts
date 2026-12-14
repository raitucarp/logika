import { every, filter, find, findIndex, max, min, sortBy, take, uniq } from "lodash-es";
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
  | { kind: "ok"; calls: number[]; repeats: number; ended: boolean }
  | { kind: "blank" }
  | { kind: "last" }
  | { kind: "mute" }
  | { kind: "hush"; turn: number }
  | { kind: "outside"; turn: number; door: number }
  | { kind: "repeat"; turn: number; first: number; door: number }
  | { kind: "drain"; door: number; list: string }
  | { kind: "cycle"; door: number; doors: number[] }
  | { kind: "ended"; door: number; count: number }
  | { kind: "wing"; door: number }
  | { kind: "behind"; door: number }
  | { kind: "skip"; door: number; turn: number; a: number; b: number };

type Problem = Exclude<Verdict, { kind: "ok" | "blank" | "last" | "mute" }>;

/** The earliest turn that breaks the list: an empty turn, an uninvited door, or (one-to-one rounds) a second call. */
function firstFault(r: ProgramRound, calls: Call[]): Problem | null {
  const seen = new Set<number>();
  const i = findIndex(calls, (c) => {
    const bad = c === null || !member(r.target, c) || (!!r.once && seen.has(c));
    if (c !== null) seen.add(c);
    return bad;
  });
  const c = calls[i];
  if (i < 0 || c === undefined) return null;
  if (c === null) return { kind: "hush", turn: i + 1 };
  if (!member(r.target, c)) return { kind: "outside", turn: i + 1, door: c };
  return { kind: "repeat", turn: i + 1, first: calls.indexOf(c) + 1, door: c };
}

/** Why an invited door is never reached. */
function missedWhy(r: ProgramRound, doors: number[], door: number, ended: boolean, drained: string | null): Problem {
  const lo = min(doors) ?? 0;
  const hi = max(doors) ?? 0;
  if (drained) return { kind: "drain", door, list: drained };
  if (ended) return { kind: "ended", door, count: doors.length };
  if (uniq(doors).length < 24) return { kind: "cycle", door, doors: sortBy(uniq(doors)) };
  const oneWing = (door < 0 && every(doors, (d) => d >= 0)) || (door > 0 && every(doors, (d) => d <= 0));
  if (bothWings(r.target) && oneWing) return { kind: "wing", door };
  if (door < lo || door > hi) return { kind: "behind", door };
  const i = findIndex(doors, (d, k) => k > 0 && (doors[k - 1] - door) * (d - door) < 0);
  return { kind: "skip", door, turn: i + 1, a: doors[i - 1] ?? lo, b: doors[i] ?? hi };
}

export function judgeProgram(r: ProgramRound, start: Start | null, tiles: TileSpec[]): Verdict {
  if (!tiles.length) return { kind: "blank" };
  if (start === "last") return { kind: "last" };
  const out = runProgram(r, start, tiles, TURNS);
  if (!out.calls.length) return { kind: "mute" };
  const fault = firstFault(r, out.calls);
  if (fault) return fault;
  const doors = filter(out.calls, (c): c is number => c !== null);
  const called = new Set(doors);
  const missing = find(checkDoors(r.target), (x) => !called.has(x));
  if (missing !== undefined) return missedWhy(r, doors, missing, out.ended, out.drained);
  if (out.ended && !finiteTarget(r.target)) return { kind: "ended", door: (max(doors) ?? 0) + 1, count: doors.length };
  return { kind: "ok", calls: take(doors, SHOWN), repeats: repeatsIn(take(doors, SHOWN)), ended: out.ended };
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
export const overOf = (r: ProgramRound, length: number, repeats: number) =>
  Math.max(0, length - r.par) + (repeats > 0 && !r.repeatsOk ? 1 : 0);

export const starsFor = (mistakes: number, over: number): 1 | 2 | 3 => (mistakes === 0 && over === 0 ? 3 : mistakes <= 1 && over <= 2 ? 2 : 1);
