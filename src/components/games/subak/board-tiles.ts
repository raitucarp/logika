import { constant, filter, flatMap, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { ReachShape, SourceSpecification, Specification } from "./types";

/** Pure rules of the subak: who waters which plot, and which plots are happy. */
export type Tile = [number, number];

export const FREE = ".";

const SCENERY = ["t", "x"];

export const boardSize = ({ map }: Specification) => ({ columns: map[0]?.length ?? 0, rows: map.length });

export const cellAt = ({ map }: Specification, [x, z]: Tile) => map[z]?.[x] ?? "";

export const allTiles = (specification: Specification): Tile[] => {
  const { columns, rows } = boardSize(specification);
  const createTileRow = (z: number) => {
    const createTile = (x: number): Tile => [x, z];
    return map(range(columns), createTile);
  };
  return flatMap(range(rows), createTileRow);
};

export const sameTile = (tile: Tile | null, otherTile: Tile | null) =>
  !!tile && !!otherTile && tile[0] === otherTile[0] && tile[1] === otherTile[1];

/** Is `tile` inside the reach of a spring of this shape and radius sitting at `at`? */
export const inReach = (shape: ReachShape, radius: number, at: Tile, tile: Tile) => {
  const deltaX = Math.abs(tile[0] - at[0]);
  const deltaZ = Math.abs(tile[1] - at[1]);
  const whenSquare = () => Math.max(deltaX, deltaZ) <= radius;
  return match(shape)
    .with("diamond", constant(deltaX + deltaZ <= radius))
    .with("square", whenSquare)
    .with("cross", constant((deltaX === 0 || deltaZ === 0) && deltaX + deltaZ <= radius))
    .exhaustive();
};

export const reachOf = (specification: Specification, { shape, radius }: SourceSpecification, at: Tile): Tile[] => {
  const isTileInReach = (tile: Tile) => inReach(shape ?? "diamond", radius, at, tile);
  return filter(allTiles(specification), isTileInReach);
};

export const isScenery = (cell: string) => includes(SCENERY, cell);
