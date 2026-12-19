import { find, flatMap, map } from "lodash-es";
import { crateAt, machineAt, pillarAt, walkable, type Board } from "./board";
import { DIRS } from "./rules";
import { sameSlip, step } from "./slips";
import type { Dir, Slip, Spec } from "./types";

/**
 * Wahyu's walk to a tapped tile: the shortest way over free tiles (eight
 * neighbours, never through a crate, pillar or machine), found breadth
 * first. Walking never pushes; it returns the steps, or null.
 */

const key = (slip: Slip) => `${slip[0]},${slip[1]}`;

export function walkPath(spec: Spec, board: Board, goal: Slip): Dir[] | null {
  const { wahyu } = board;
  const open = (slip: Slip) => walkable(spec, slip) && !crateAt(board, slip) && !pillarAt(spec, slip) && !machineAt(spec, slip);
  if (!open(goal)) return null;
  const seen = new Map<string, { from: Slip | null; dir: Dir | null }>([[key(wahyu), { from: null, dir: null }]]);
  const grow = (frontier: Slip[], left: number): boolean => {
    if (frontier.length === 0 || left <= 0) return false;
    if (find(frontier, (slip) => sameSlip(slip, goal))) return true;
    const next = flatMap(frontier, (slip) =>
      map(DIRS, (direction) => ({ s: slip, d: direction, n: step(slip, direction) })).filter(({ n }) => open(n) && !seen.has(key(n)))
    ).filter(({ n }) => {
      if (seen.has(key(n))) return false;
      return !!seen.set(key(n), { from: null, dir: null });
    });
    next.forEach(({ s, d, n }) => seen.set(key(n), { from: s, dir: d }));
    return grow(map(next, "n"), left - 1);
  };
  if (!grow([wahyu], 200)) return null;
  const back = (slip: Slip, acc: Dir[]): Dir[] => {
    const link = seen.get(key(slip));
    return link?.from && link.dir ? back(link.from, [link.dir, ...acc]) : acc;
  };
  return back(goal, []);
}

/** The step from Wahyu to a neighbouring tile, if it is one. */
export function stepTo(board: Board, tile: Slip): Dir | null {
  const { wahyu } = board;
  const direction: Dir = [tile[0] - wahyu[0], tile[1] - wahyu[1]];
  return Math.max(Math.abs(direction[0]), Math.abs(direction[1])) === 1 ? direction : null;
}
