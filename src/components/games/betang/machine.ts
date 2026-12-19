import { find, range, transform } from "lodash-es";
import { match } from "ts-pattern";
import { listAt, member } from "./rules";
import type { ListSpec, ProgramRound, Start, TileSpec } from "./types";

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
  p: number;
  odd: number;
  pc: number;
  readonly cur: Record<string, number>;
  readonly seen: Set<number>;
  /** The list a drain tile is emptying (the body never runs again). */
  drain: string | null;
}

const OPS_PER_TURN = 12;
const SEARCH = 1500;
const TRAIL = 40;

/** One turn of the list (the machine's own state, so it grows in place). */
const call = (machine: Machine, x: Call) => {
  const { calls, seen } = machine;
  calls.push(x);
  if (x === null) return;
  seen.add(x);
  machine.p = x;
};

/** The next entry of a list (the next one not yet called, for fresh takes); null when none is left. */
function nextOf(machine: Machine, key: string, list: ListSpec, isFresh: boolean): number | null {
  const { rule } = list;
  const { cur, seen } = machine;
  const at = cur[key] ?? 1;
  const n = isFresh ? find(range(at, at + SEARCH), (index) => !seen.has(listAt(rule, index))) : at;
  if (n === undefined) return null;
  cur[key] = n + 1;
  return listAt(rule, n);
}

function take(machine: Machine, programRound: ProgramRound, tile: TileSpec, stand: number | null) {
  const { fresh, miss } = tile;
  const key = tile.list ?? "";
  const list = programRound.lists?.[key];
  if (!list) return;
  const door = nextOf(machine, key, list, !!fresh);
  if (door === null) return void (machine.hasEnded = true);
  machine.p = door;
  if (!miss || member(programRound.target, door)) return call(machine, door);
  if (miss === "hush" || stand === null) return call(machine, null);
  call(machine, stand);
}

function exec(machine: Machine, programRound: ProgramRound, tile: TileSpec, stand: number | null) {
  const { kind, n, list } = tile;
  match(kind)
    .with("knock", () => call(machine, machine.p))
    .with("right", () => (machine.p += n ?? 1))
    .with("left", () => (machine.p -= n ?? 1))
    .with("cross", () => (machine.p = machine.p === 0 ? 0 : -machine.p))
    .with("odd", () => {
      machine.p += 2 * machine.odd + 1;
      machine.odd += 1;
    })
    .with("take", () => take(machine, programRound, tile, stand))
    .with("drain", () => (machine.drain = list ?? null))
    .exhaustive();
}

/** Runs the program until `turns` turns are called (or it ends, or it keeps walking without calling). */
export function runProgram(programRound: ProgramRound, start: Start | null, tiles: TileSpec[], turns: number): RunOut {
  const door = typeof start === "number" ? start : 0;
  const init: Machine = {
    calls: [], hasEnded: false, drained: null, trail: [], p: door, odd: 0, pc: 0, cur: {}, seen: new Set(), drain: null,
  };
  if (!tiles.length) return init;
  const machine = transform(
    range(turns * OPS_PER_TURN + 40),
    (acc: Machine, index: number) => {
      const { trail, calls } = acc;
      if (acc.drain) {
        const list = programRound.lists?.[acc.drain];
        const next = list ? nextOf(acc, acc.drain, list, false) : null;
        acc.drained = acc.drain;
        call(acc, next);
      } else {
        const tile = tiles[acc.pc];
        acc.pc = (acc.pc + 1) % tiles.length;
        if (tile) exec(acc, programRound, tile, door);
      }
      if (index < TRAIL) trail.push(acc.p);
      return calls.length < turns && !acc.hasEnded;
    },
    init
  );
  return { calls: machine.calls, hasEnded: machine.hasEnded, drained: machine.drained, trail: machine.trail };
}

/** The first turn (from 1) at which door x is called, if it is called within `limit` turns. */
export function firstTurn(programRound: ProgramRound, start: Start | null, tiles: TileSpec[], x: number, limit = 1200): number | null {
  const { calls } = runProgram(programRound, start, tiles, limit);
  const index = calls.indexOf(x);
  return index >= 0 ? index + 1 : null;
}
