import { fromPairs, map, max, values } from "lodash-es";
import type { BoardSpecification, Specification, PegSpecification, OrderSpecification } from "./types";

/**
 * Geometry of the workshop in the site frame. The site group is turned 45°
 * so local x runs straight across the screen and local −z runs up it. The
 * spool rack stands left, the workbench (pine peg board) in the middle, the
 * order card right; the tool stations line the front edge.
 */

export const SITE_TURN = Math.PI / 4;
export const PEG_TOP = 0.34;
/** Height of the deck the tables stand on. */
export const FLOOR = -0.32;
export const CARD_SCALE = 0.62;
export const TOOL_DELTA_X = 1.42;
const RING_RADIUS_X = 2.25;
const RING_RADIUS_Z = 1.5;
const ROW_DELTA_X = 0.85;

export interface Spot {
  readonly x: number;
  readonly z: number;
}

/** Peg spots of a board (centred on 0): around the board, or along a row. */
export function pegSpots(board: BoardSpecification): Record<string, Spot> {
  const { pegs, layout } = board;
  const length = pegs.length;
  const createPegSpot = ({ id }: PegSpecification, index: number) => {
    if (layout === "row") return [id, { x: (index - (length - 1) / 2) * ROW_DELTA_X, z: 0.1 }];
    const angle = Math.PI / 4 - (index * 2 * Math.PI) / length;
    return [id, { x: -RING_RADIUS_X * Math.cos(angle), z: RING_RADIUS_Z * Math.sin(angle) }];
  };
  return fromPairs(map(pegs, createPegSpot));
}

/** Board top size (w along x, d along z). */
export const boardSize = ({ layout, pegs }: BoardSpecification) =>
  layout === "row"
    ? { width: (pegs.length - 1) * ROW_DELTA_X + 1.3, depth: 2.5 }
    : { width: RING_RADIUS_X * 1.42 + 1.45, depth: RING_RADIUS_Z * 1.42 + 1.45 };

const readOrderLength = ({ tools }: OrderSpecification) => tools.length;

/** Extents shared by every order of the level, so the workshop and the camera stay put. */
export function extentsOf(specification: Specification) {
  const { boards, orders } = specification;
  const sizes = map(values(boards), boardSize);
  const width = max(map(sizes, "width")) ?? 4.6;
  const depth = max(map(sizes, "depth")) ?? 3.5;
  const tools = max(map(orders, readOrderLength)) ?? 1;
  const cardWidth = width * CARD_SCALE + 0.5;
  return {
    width,
    depth,
    tools,
    cardWidth,
    rackX: -width / 2 - 1.05,
    cardX: width / 2 + 0.75 + cardWidth / 2,
    cardZ: -0.35,
    toolZ: depth / 2 + 0.95,
  };
}

export type Extents = ReturnType<typeof extentsOf>;

/** Spot of rack spool i (a column front to back). */
export const spoolSpot = ({ rackX }: Extents, index: number, spoolCount: number): Spot => ({
  x: rackX,
  z: (index - (spoolCount - 1) / 2) * 1.15,
});
