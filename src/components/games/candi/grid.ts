import { filter, find, flatMap, includes, map, maxBy } from "lodash-es";
import type { Coordinate } from "./types";

export interface Cell extends Coordinate {
  readonly symbol: string;
}

/** Tiles nobody can stand on. */
export const SOLID = ["#", "~", "t", "L", " "];

export const DIRECTIONS: Coordinate[] = [
  { x: 1, z: 0 },
  { x: -1, z: 0 },
  { x: 0, z: 1 },
  { x: 0, z: -1 },
];

export const tileKey = ({ x, z }: Coordinate) => `${x},${z}`;
const parseKey = (key: string): Coordinate => {
  const [x, z] = map(key.split(","), Number);
  return { x, z };
};
export const add = ({ x, z }: Coordinate, otherCoordinate: Coordinate): Coordinate => ({
  x: x + otherCoordinate.x,
  z: z + otherCoordinate.z,
});

const createCell = (row: string, z: number) => {
  const createGridCell = (symbol: string, x: number) => ({ x, z, symbol });
  return map(row.split(""), createGridCell);
};

export function parseGrid(rows: string[]) {
  const cells: Cell[] = flatMap(rows, createCell);
  const at = ({ z, x }: Coordinate) => rows[z]?.[x] ?? " ";
  const columns = maxBy(rows, "length")?.length ?? 0;
  const marks = (cellHeight: string) => filter(cells, { symbol: cellHeight });
  const start = find(cells, { symbol: "S" }) ?? { x: 1, z: 1, symbol: "S" };
  return {
    cells,
    columns,
    rows: rows.length,
    at,
    marks,
    start,
    exit: find(cells, { symbol: "X" }),
    isSolid: (coordinate: Coordinate) => includes(SOLID, at(coordinate)),
    isWall: (coordinate: Coordinate) => at(coordinate) === "#",
  };
}

export type Grid = ReturnType<typeof parseGrid>;

type CanEnterFunction = (coordinate: Coordinate) => boolean;

/**
 * Breadth-first path from `from` to `to` (excluding `from`), or `[]` when
 * unreachable. `canEnter` decides which tiles may be crossed.
 */
export function findPath(from: Coordinate, to: Coordinate, canEnter: CanEnterFunction): Coordinate[] {
  const startKey = tileKey(from);
  const goal = tileKey(to);
  const previous = new Map<string, string>([[startKey, ""]]);
  const expand = (frontier: Coordinate[]): void => {
    if (frontier.length === 0 || previous.has(goal)) return;
    const expandCoordinate = (coordinate: Coordinate) => {
      const toNeighborCoordinate = (otherCoordinate: Coordinate) => add(coordinate, otherCoordinate);
      const isUnvisitedAndOpen = (candidateCoordinate: Coordinate) =>
        !previous.has(tileKey(candidateCoordinate)) && canEnter(candidateCoordinate);
      const createOtherCoordinate = (otherCoordinate: Coordinate) => {
        previous.set(tileKey(otherCoordinate), tileKey(coordinate));
        return otherCoordinate;
      };
      return map(filter(map(DIRECTIONS, toNeighborCoordinate), isUnvisitedAndOpen), createOtherCoordinate);
    };
    const next = flatMap(frontier, expandCoordinate);
    expand(next);
  };
  expand([from]);
  const walk = (key: string): string[] =>
    key === startKey || !previous.has(key) ? [] : [...walk(previous.get(key) ?? startKey), key];
  return previous.has(goal) ? map(walk(goal), parseKey) : [];
}

/** Centre of the map and a half-height that fits it on a wide screen. */
export function frameFor(grid: Grid) {
  const { columns, rows } = grid;
  const span = columns + rows;
  const halfHeight = Math.max(span / (2 * Math.sqrt(6)) + 1.1, span / (2 * Math.sqrt(2)) / 1.62);
  return { center: { x: (columns - 1) / 2, z: (rows - 1) / 2 }, halfHeight };
}
