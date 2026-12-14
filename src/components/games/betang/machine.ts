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
  calls: Call[];
  /** A fresh take found nothing new: the list is finite and ends here. */
  ended: boolean;
  /** The list a drain tile got stuck in. */
  drained: string | null;
  /** Tingang's door after each of the first instructions (to animate a program that never knocks). */
  trail: number[];
}

interface Machine extends RunOut {
  p: number;
  odd: number;
  pc: number;
  cur: Record<string, number>;
  seen: Set<number>;
  /** The list a drain tile is emptying (the body never runs again). */
  drain: string | null;
}

const OPS_PER_TURN = 12;
const SEARCH = 1500;
const TRAIL = 40;

/** One turn of the list (the machine's own state, so it grows in place). */
const call = (m: Machine, x: Call) => {
  m.calls.push(x);
  if (x === null) return;
  m.seen.add(x);
  m.p = x;
};

/** The next entry of a list (the next one not yet called, for fresh takes); null when none is left. */
function nextOf(m: Machine, key: string, list: ListSpec, fresh: boolean): number | null {
  const at = m.cur[key] ?? 1;
  const n = fresh ? find(range(at, at + SEARCH), (k) => !m.seen.has(listAt(list.rule, k))) : at;
  if (n === undefined) return null;
  m.cur[key] = n + 1;
  return listAt(list.rule, n);
}

function take(m: Machine, r: ProgramRound, tile: TileSpec, stand: number | null) {
  const key = tile.list ?? "";
  const list = r.lists?.[key];
  if (!list) return;
  const door = nextOf(m, key, list, !!tile.fresh);
  if (door === null) return void (m.ended = true);
  m.p = door;
  if (!tile.miss || member(r.target, door)) return call(m, door);
  if (tile.miss === "hush" || stand === null) return call(m, null);
  call(m, stand);
}

function exec(m: Machine, r: ProgramRound, tile: TileSpec, stand: number | null) {
  match(tile.kind)
    .with("knock", () => call(m, m.p))
    .with("right", () => (m.p += tile.n ?? 1))
    .with("left", () => (m.p -= tile.n ?? 1))
    .with("cross", () => (m.p = m.p === 0 ? 0 : -m.p))
    .with("odd", () => {
      m.p += 2 * m.odd + 1;
      m.odd += 1;
    })
    .with("take", () => take(m, r, tile, stand))
    .with("drain", () => (m.drain = tile.list ?? null))
    .exhaustive();
}

/** Runs the program until `turns` turns are called (or it ends, or it keeps walking without calling). */
export function runProgram(r: ProgramRound, start: Start | null, tiles: TileSpec[], turns: number): RunOut {
  const door = typeof start === "number" ? start : 0;
  const init: Machine = {
    calls: [], ended: false, drained: null, trail: [], p: door, odd: 0, pc: 0, cur: {}, seen: new Set(), drain: null,
  };
  if (!tiles.length) return init;
  const m = transform(
    range(turns * OPS_PER_TURN + 40),
    (acc: Machine, i: number) => {
      if (acc.drain) {
        const list = r.lists?.[acc.drain];
        const next = list ? nextOf(acc, acc.drain, list, false) : null;
        acc.drained = acc.drain;
        call(acc, next);
      } else {
        const tile = tiles[acc.pc];
        acc.pc = (acc.pc + 1) % tiles.length;
        if (tile) exec(acc, r, tile, door);
      }
      if (i < TRAIL) acc.trail.push(acc.p);
      return acc.calls.length < turns && !acc.ended;
    },
    init
  );
  return { calls: m.calls, ended: m.ended, drained: m.drained, trail: m.trail };
}

/** The first turn (from 1) at which door x is called, if it is called within `limit` turns. */
export function firstTurn(r: ProgramRound, start: Start | null, tiles: TileSpec[], x: number, limit = 1200): number | null {
  const { calls } = runProgram(r, start, tiles, limit);
  const i = calls.indexOf(x);
  return i >= 0 ? i + 1 : null;
}
