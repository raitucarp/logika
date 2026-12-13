import { filter, find, flatMap, includes, map, maxBy } from "lodash-es";
import type { Coord } from "./types";

export interface Cell extends Coord {
  ch: string;
}

/** Tiles nobody can stand on. */
export const SOLID = ["#", "~", "t", "L", " "];

export const DIRS: Coord[] = [
  { x: 1, z: 0 },
  { x: -1, z: 0 },
  { x: 0, z: 1 },
  { x: 0, z: -1 },
];

export const tileKey = (c: Coord) => `${c.x},${c.z}`;
const parseKey = (key: string): Coord => {
  const [x, z] = map(key.split(","), Number);
  return { x, z };
};
export const add = (a: Coord, b: Coord): Coord => ({ x: a.x + b.x, z: a.z + b.z });

export function parseGrid(rows: string[]) {
  const cells: Cell[] = flatMap(rows, (row, z) => map(row.split(""), (ch, x) => ({ x, z, ch })));
  const at = (c: Coord) => rows[c.z]?.[c.x] ?? " ";
  const cols = maxBy(rows, "length")?.length ?? 0;
  const marks = (ch: string) => filter(cells, { ch });
  const start = find(cells, { ch: "S" }) ?? { x: 1, z: 1, ch: "S" };
  return {
    cells,
    cols,
    rows: rows.length,
    at,
    marks,
    start,
    exit: find(cells, { ch: "X" }),
    isSolid: (c: Coord) => includes(SOLID, at(c)),
    isWall: (c: Coord) => at(c) === "#",
  };
}

export type Grid = ReturnType<typeof parseGrid>;

/**
 * Breadth-first path from `from` to `to` (excluding `from`), or `[]` when
 * unreachable. `canEnter` decides which tiles may be crossed.
 */
export function findPath(from: Coord, to: Coord, canEnter: (c: Coord) => boolean): Coord[] {
  const startKey = tileKey(from);
  const goal = tileKey(to);
  const prev = new Map<string, string>([[startKey, ""]]);
  const expand = (frontier: Coord[]): void => {
    if (frontier.length === 0 || prev.has(goal)) return;
    const next = flatMap(frontier, (c) =>
      map(
        filter(map(DIRS, (d) => add(c, d)), (n) => !prev.has(tileKey(n)) && canEnter(n)),
        (n) => {
          prev.set(tileKey(n), tileKey(c));
          return n;
        }
      )
    );
    expand(next);
  };
  expand([from]);
  const walk = (key: string): string[] => (key === startKey || !prev.has(key) ? [] : [...walk(prev.get(key) ?? startKey), key]);
  return prev.has(goal) ? map(walk(goal), parseKey) : [];
}

/** Centre of the map and a half-height that fits it on a wide screen. */
export function frameFor(grid: Grid) {
  const span = grid.cols + grid.rows;
  const halfHeight = Math.max(span / (2 * Math.sqrt(6)) + 1.1, span / (2 * Math.sqrt(2)) / 1.62);
  return { center: { x: (grid.cols - 1) / 2, z: (grid.rows - 1) / 2 }, halfHeight };
}
