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

const key = (s: Slip) => `${s[0]},${s[1]}`;

export function walkPath(spec: Spec, board: Board, goal: Slip): Dir[] | null {
  const open = (s: Slip) => walkable(spec, s) && !crateAt(board, s) && !pillarAt(spec, s) && !machineAt(spec, s);
  if (!open(goal)) return null;
  const seen = new Map<string, { from: Slip | null; dir: Dir | null }>([[key(board.wahyu), { from: null, dir: null }]]);
  const grow = (frontier: Slip[], left: number): boolean => {
    if (frontier.length === 0 || left <= 0) return false;
    if (find(frontier, (s) => sameSlip(s, goal))) return true;
    const next = flatMap(frontier, (s) =>
      map(DIRS, (d) => ({ s, d, n: step(s, d) })).filter(({ n }) => open(n) && !seen.has(key(n)))
    ).filter(({ n }) => {
      if (seen.has(key(n))) return false;
      return !!seen.set(key(n), { from: null, dir: null });
    });
    next.forEach(({ s, d, n }) => seen.set(key(n), { from: s, dir: d }));
    return grow(map(next, "n"), left - 1);
  };
  if (!grow([board.wahyu], 200)) return null;
  const back = (s: Slip, acc: Dir[]): Dir[] => {
    const link = seen.get(key(s));
    return link?.from && link.dir ? back(link.from, [link.dir, ...acc]) : acc;
  };
  return back(goal, []);
}

/** The step from Wahyu to a neighbouring tile, if it is one. */
export function stepTo(board: Board, tile: Slip): Dir | null {
  const d: Dir = [tile[0] - board.wahyu[0], tile[1] - board.wahyu[1]];
  return Math.max(Math.abs(d[0]), Math.abs(d[1])) === 1 ? d : null;
}
