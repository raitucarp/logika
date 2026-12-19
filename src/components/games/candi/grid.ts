import { filter, find, flatMap, includes, map, maxBy } from "lodash-es";
import type { Coord } from "./types";

export interface Cell extends Coord {
  readonly ch: string;
}

/** Tiles nobody can stand on. */
export const SOLID = ["#", "~", "t", "L", " "];

export const DIRS: Coord[] = [
  { x: 1, z: 0 },
  { x: -1, z: 0 },
  { x: 0, z: 1 },
  { x: 0, z: -1 },
];

export const tileKey = ({ x, z }: Coord) => `${x},${z}`;
const parseKey = (key: string): Coord => {
  const [x, z] = map(key.split(","), Number);
  return { x, z };
};
export const add = ({ x, z }: Coord, otherCoord: Coord): Coord => ({ x: x + otherCoord.x, z: z + otherCoord.z });

export function parseGrid(rows: string[]) {
  const cells: Cell[] = flatMap(rows, (row, z) => map(row.split(""), (ch, x) => ({ x, z, ch })));
  const at = ({ z, x }: Coord) => rows[z]?.[x] ?? " ";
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
    isSolid: (coord: Coord) => includes(SOLID, at(coord)),
    isWall: (coord: Coord) => at(coord) === "#",
  };
}

export type Grid = ReturnType<typeof parseGrid>;

/**
 * Breadth-first path from `from` to `to` (excluding `from`), or `[]` when
 * unreachable. `canEnter` decides which tiles may be crossed.
 */
export function findPath(from: Coord, to: Coord, canEnter: (coord: Coord) => boolean): Coord[] {
  const startKey = tileKey(from);
  const goal = tileKey(to);
  const previous = new Map<string, string>([[startKey, ""]]);
  const expand = (frontier: Coord[]): void => {
    if (frontier.length === 0 || previous.has(goal)) return;
    const next = flatMap(frontier, (coord) =>
      map(
        filter(map(DIRS, (otherCoord) => add(coord, otherCoord)), (candidateCoord) => !previous.has(tileKey(candidateCoord)) && canEnter(candidateCoord)),
        (otherCoord) => {
          previous.set(tileKey(otherCoord), tileKey(coord));
          return otherCoord;
        }
      )
    );
    expand(next);
  };
  expand([from]);
  const walk = (key: string): string[] => (key === startKey || !previous.has(key) ? [] : [...walk(previous.get(key) ?? startKey), key]);
  return previous.has(goal) ? map(walk(goal), parseKey) : [];
}

/** Centre of the map and a half-height that fits it on a wide screen. */
export function frameFor(grid: Grid) {
  const { cols, rows } = grid;
  const span = cols + rows;
  const halfHeight = Math.max(span / (2 * Math.sqrt(6)) + 1.1, span / (2 * Math.sqrt(2)) / 1.62);
  return { center: { x: (cols - 1) / 2, z: (rows - 1) / 2 }, halfHeight };
}
