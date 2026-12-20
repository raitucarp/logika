import { find, range, transform } from "lodash-es";
import { match } from "ts-pattern";
import { listAt, member } from "./rules";
import type { ListSpecification, ProgramRound, Start, TileSpecification } from "./types";

/**
 * Tingang's calling program as a tiny machine. The start tile puts him at
 * a door (or names the stand-in door of swap tiles); the program body then
 * repeats forever. Every knock or take is one turn of the list
 * f(1), f(2), …; a hushed take is a turn with nobody called. A drain tile
 * ("call all of one list first") never comes back to the body.
 */

export type Call = number | null;

export interface RunOut {
  readonly calls: Call[];
  /** A fresh take found nothing new: the list is finite and ends here. */
  hasEnded: boolean;
  /** The list a drain tile got stuck in. */
  drained: string | null;
  /** Tingang's door after each of the first instructions (to animate a program that never knocks). */
  readonly trail: number[];
}

interface Machine extends RunOut {
  door: number;
  odd: number;
  tileIndex: number;
  readonly current: Record<string, number>;
  readonly seen: Set<number>;
  /** The list a drain tile is emptying (the body never runs again). */
  drain: string | null;
}

const OPERATIONS_PER_TURN = 12;
const SEARCH = 1500;
const TRAIL = 40;

/** One turn of the list (the machine's own state, so it grows in place). */
const call = (machine: Machine, x: Call) => {
  const { calls, seen } = machine;
  calls.push(x);
  if (x === null) return;
  seen.add(x);
  machine.door = x;
};

/** The next entry of a list (the next one not yet called, for fresh takes); null when none is left. */
function nextOf(machine: Machine, key: string, list: ListSpecification, isFresh: boolean): number | null {
  const { rule } = list;
  const { current, seen } = machine;
  const at = current[key] ?? 1;
  const isUncalledEntry = (index: number) => !seen.has(listAt(rule, index));
  const entryNumber = isFresh ? find(range(at, at + SEARCH), isUncalledEntry) : at;
  if (entryNumber === undefined) return null;
  current[key] = entryNumber + 1;
  return listAt(rule, entryNumber);
}

function take(machine: Machine, programRound: ProgramRound, tile: TileSpecification, stand: number | null) {
  const { fresh, miss } = tile;
  const key = tile.list ?? "";
  const list = programRound.lists?.[key];
  if (!list) return;
  const door = nextOf(machine, key, list, !!fresh);
  if (door === null) return void (machine.hasEnded = true);
  machine.door = door;
  if (!miss || member(programRound.target, door)) return call(machine, door);
  if (miss === "hush" || stand === null) return call(machine, null);
  call(machine, stand);
}

function execute(machine: Machine, programRound: ProgramRound, tile: TileSpecification, stand: number | null) {
  const { kind, doorCount, list } = tile;
  const whenKnock = () => call(machine, machine.door);
  const whenRight = () => (machine.door += doorCount ?? 1);
  const whenLeft = () => (machine.door -= doorCount ?? 1);
  const whenCross = () => (machine.door = machine.door === 0 ? 0 : -machine.door);
  const whenOdd = () => {
    machine.door += 2 * machine.odd + 1;
    machine.odd += 1;
  };
  const whenTake = () => take(machine, programRound, tile, stand);
  const whenDrain = () => (machine.drain = list ?? null);
  match(kind)
    .with("knock", whenKnock)
    .with("right", whenRight)
    .with("left", whenLeft)
    .with("cross", whenCross)
    .with("odd", whenOdd)
    .with("take", whenTake)
    .with("drain", whenDrain)
    .exhaustive();
}

/** Runs the program until `turns` turns are called (or it ends, or it keeps walking without calling). */
export function runProgram(
  programRound: ProgramRound,
  start: Start | null,
  tiles: TileSpecification[],
  turns: number
): RunOut {
  const door = typeof start === "number" ? start : 0;
  const initial: Machine = {
    calls: [],
    hasEnded: false,
    drained: null,
    trail: [],
    door,
    odd: 0,
    tileIndex: 0,
    current: {},
    seen: new Set(),
    drain: null,
  };
  if (!tiles.length) return initial;
  const runProgramTurn = (accumulator: Machine, index: number) => {
    const { trail, calls } = accumulator;
    if (accumulator.drain) {
      const list = programRound.lists?.[accumulator.drain];
      const next = list ? nextOf(accumulator, accumulator.drain, list, false) : null;
      accumulator.drained = accumulator.drain;
      call(accumulator, next);
    } else {
      const tile = tiles[accumulator.tileIndex];
      accumulator.tileIndex = (accumulator.tileIndex + 1) % tiles.length;
      if (tile) execute(accumulator, programRound, tile, door);
    }
    if (index < TRAIL) trail.push(accumulator.door);
    return calls.length < turns && !accumulator.hasEnded;
  };
  const machine = transform(range(turns * OPERATIONS_PER_TURN + 40), runProgramTurn, initial);
  return { calls: machine.calls, hasEnded: machine.hasEnded, drained: machine.drained, trail: machine.trail };
}

/** The first turn (from 1) at which door x is called, if it is called within `limit` turns. */
export function firstTurn(
  programRound: ProgramRound,
  start: Start | null,
  tiles: TileSpecification[],
  x: number,
  limit = 1200
): number | null {
  const { calls } = runProgram(programRound, start, tiles, limit);
  const index = calls.indexOf(x);
  return index >= 0 ? index + 1 : null;
}
