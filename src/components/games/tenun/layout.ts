import { fromPairs, map, max, values } from "lodash-es";
import type { BoardSpec, Spec } from "./types";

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
export const TOOL_DX = 1.42;
const RING_RX = 2.25;
const RING_RZ = 1.5;
const ROW_DX = 0.85;

export interface Spot {
  readonly x: number;
  readonly z: number;
}

/** Peg spots of a board (centred on 0): around the board, or along a row. */
export function pegSpots(board: BoardSpec): Record<string, Spot> {
  const { pegs, layout } = board;
  const n = pegs.length;
  return fromPairs(
    map(pegs, ({ id }, index) => {
      if (layout === "row") return [id, { x: (index - (n - 1) / 2) * ROW_DX, z: 0.1 }];
      const angle = Math.PI / 4 - (index * 2 * Math.PI) / n;
      return [id, { x: -RING_RX * Math.cos(angle), z: RING_RZ * Math.sin(angle) }];
    })
  );
}

/** Board top size (w along x, d along z). */
export const boardSize = ({ layout, pegs }: BoardSpec) =>
  layout === "row" ? { w: (pegs.length - 1) * ROW_DX + 1.3, d: 2.5 } : { w: RING_RX * 1.42 + 1.45, d: RING_RZ * 1.42 + 1.45 };

/** Extents shared by every order of the level, so the workshop and the camera stay put. */
export function extentsOf(spec: Spec) {
  const { boards, orders } = spec;
  const sizes = map(values(boards), boardSize);
  const width = max(map(sizes, "w")) ?? 4.6;
  const d = max(map(sizes, "d")) ?? 3.5;
  const tools = max(map(orders, ({ tools }) => tools.length)) ?? 1;
  const cardW = width * CARD_SCALE + 0.5;
  return {
    w: width,
    d,
    tools,
    cardW,
    rackX: -width / 2 - 1.05,
    cardX: width / 2 + 0.75 + cardW / 2,
    cardZ: -0.35,
    toolZ: d / 2 + 0.95,
  };
}

export type Extents = ReturnType<typeof extentsOf>;

/** Spot of rack spool i (a column front to back). */
export const spoolSpot = ({ rackX }: Extents, index: number, n: number): Spot => ({ x: rackX, z: (index - (n - 1) / 2) * 1.15 });
