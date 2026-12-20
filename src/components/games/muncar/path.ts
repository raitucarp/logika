import { find, flatMap, map } from "lodash-es";
import { crateAt, machineAt, pillarAt, walkable, type Board } from "./board";
import { DIRECTIONS } from "./rules";
import { sameSlip, step } from "./slips";
import type { Direction, Slip, Specification } from "./types";

interface IsUnseenOpenTileInput {
  reached: Slip;
}

interface SetSeenInput {
  origin: Slip;
  direction: Direction;
  reached: Slip;
}

/**
 * Wahyu's walk to a tapped tile: the shortest way over free tiles (eight
 * neighbours, never through a crate, pillar or machine), found breadth
 * first. Walking never pushes; it returns the steps, or null.
 */

const key = (slip: Slip) => `${slip[0]},${slip[1]}`;

export function walkPath(specification: Specification, board: Board, goal: Slip): Direction[] | null {
  const { wahyu } = board;
  const open = (slip: Slip) =>
    walkable(specification, slip) &&
    !crateAt(board, slip) &&
    !pillarAt(specification, slip) &&
    !machineAt(specification, slip);
  if (!open(goal)) return null;
  const seen = new Map<string, { from: Slip | null; direction: Direction | null }>([
    [key(wahyu), { from: null, direction: null }],
  ]);
  const grow = (frontier: Slip[], left: number): boolean => {
    if (frontier.length === 0 || left <= 0) return false;
    const isGoalSlip = (slip: Slip) => sameSlip(slip, goal);
    if (find(frontier, isGoalSlip)) return true;
    const listReachableSteps = (slip: Slip) => {
      const createStep = (direction: Direction) => ({ origin: slip, direction, reached: step(slip, direction) });
      const isUnseenOpenTile = ({ reached }: IsUnseenOpenTileInput) => open(reached) && !seen.has(key(reached));
      return map(DIRECTIONS, createStep).filter(isUnseenOpenTile);
    };
    const isNewlySeen = ({ reached }: IsUnseenOpenTileInput) => {
      if (seen.has(key(reached))) return false;
      return !!seen.set(key(reached), { from: null, direction: null });
    };
    const next = flatMap(frontier, listReachableSteps).filter(isNewlySeen);
    const setSeen = ({ origin, direction, reached }: SetSeenInput) =>
      seen.set(key(reached), { from: origin, direction });
    next.forEach(setSeen);
    return grow(map(next, "reached"), left - 1);
  };
  if (!grow([wahyu], 200)) return null;
  const back = (slip: Slip, accumulator: Direction[]): Direction[] => {
    const link = seen.get(key(slip));
    return link?.from && link.direction ? back(link.from, [link.direction, ...accumulator]) : accumulator;
  };
  return back(goal, []);
}

/** The step from Wahyu to a neighbouring tile, if it is one. */
export function stepTo(board: Board, tile: Slip): Direction | null {
  const { wahyu } = board;
  const direction: Direction = [tile[0] - wahyu[0], tile[1] - wahyu[1]];
  return Math.max(Math.abs(direction[0]), Math.abs(direction[1])) === 1 ? direction : null;
}
