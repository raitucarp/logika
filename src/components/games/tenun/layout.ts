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
  x: number;
  z: number;
}

/** Peg spots of a board (centred on 0): around the board, or along a row. */
export function pegSpots(board: BoardSpec): Record<string, Spot> {
  const n = board.pegs.length;
  return fromPairs(
    map(board.pegs, (p, i) => {
      if (board.layout === "row") return [p.id, { x: (i - (n - 1) / 2) * ROW_DX, z: 0.1 }];
      const a = Math.PI / 4 - (i * 2 * Math.PI) / n;
      return [p.id, { x: -RING_RX * Math.cos(a), z: RING_RZ * Math.sin(a) }];
    })
  );
}

/** Board top size (w along x, d along z). */
export const boardSize = (board: BoardSpec) =>
  board.layout === "row" ? { w: (board.pegs.length - 1) * ROW_DX + 1.3, d: 2.5 } : { w: RING_RX * 1.42 + 1.45, d: RING_RZ * 1.42 + 1.45 };

/** Extents shared by every order of the level, so the workshop and the camera stay put. */
export function extentsOf(spec: Spec) {
  const sizes = map(values(spec.boards), boardSize);
  const w = max(map(sizes, "w")) ?? 4.6;
  const d = max(map(sizes, "d")) ?? 3.5;
  const tools = max(map(spec.orders, (o) => o.tools.length)) ?? 1;
  const cardW = w * CARD_SCALE + 0.5;
  const toolsW = tools * TOOL_DX;
  return {
    w,
    d,
    tools,
    cardW,
    rackX: -w / 2 - 1.05,
    cardX: w / 2 + 0.75 + cardW / 2,
    cardZ: -0.35,
    toolZ: d / 2 + 0.95,
    toolX0: -(toolsW - TOOL_DX) / 2 - 0.3,
  };
}

export type Extents = ReturnType<typeof extentsOf>;

/** Spot of tool station i (front row). */
export const toolSpot = (ext: Extents, i: number): Spot => ({ x: ext.toolX0 + i * TOOL_DX, z: ext.toolZ });

/** Spot of rack spool i (a column front to back). */
export const spoolSpot = (ext: Extents, i: number, n: number): Spot => ({ x: ext.rackX, z: (i - (n - 1) / 2) * 1.0 });
