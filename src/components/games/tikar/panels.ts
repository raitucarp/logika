import { flatMap, map, max } from "lodash-es";
import { plateSize, type LoomPart, type TextRatios } from "./plan";
import { boundsOf, boxOf, rect, type Box, type Rect } from "./shapes";

/** The order board and the tool rack around the loom: their measures and the finished plan. */

/** Panel measures at text size `u`: the board (widest and tallest order) and the rack cells. */
export function panelSizes(textRatios: TextRatios, u: number) {
  const { slots, bell } = textRatios;
  const lines = max(map(textRatios.board, "length")) ?? 2;
  return {
    // At least the plaques' click padding, so click areas never reach a neighbour.
    gap: Math.max(0.2 * u, 0.2),
    /** How far a plaque's click area reaches past its text (plaque.ts pads by 0.35 × 0.22). */
    reach: 0.2,
    pad: 0.15 * u,
    boardW: ((max(flatMap(textRatios.board)) ?? 4) + 0.4) * u,
    boardH: lines * u + (lines - 1) * 0.1 * u + 0.3 * u,
    cellW: (max([...slots, bell]) ?? 4) * u,
    colGap: Math.max(0.4, 0.4 * u),
    rowGap: Math.max(0.24, 0.25 * u),
  };
}

export interface Plan {
  readonly u: number;
  readonly plate: number;
  readonly loom: LoomPart["loom"];
  readonly rows: Rect[];
  readonly cols: Rect[];
  /** Spot of the order board; its plank stands on the yard at the spot's bottom. */
  readonly board: Rect;
  readonly slots: Rect[];
  readonly bell: Rect;
  readonly rackPlank: Rect;
  readonly box: Box;
}

/** A plan from the loom, the board spot and the rack cells (slots, then the bell). */
export function finish(part: LoomPart, board: Rect, cells: Rect[], pad: number): Plan {
  const cellBox = boxOf(map(cells, boundsOf));
  const rackPlank = rect((cellBox.sx0 + cellBox.sx1) / 2, (cellBox.sy0 + cellBox.sy1) / 2, cellBox.sx1 - cellBox.sx0 + 2 * pad, cellBox.sy1 - cellBox.sy0 + 2 * pad);
  const { u, loom, rows, cols, solid } = part;
  const box = boxOf(map([...solid, board, rackPlank], boundsOf));
  return { u, plate: plateSize(u), loom, rows, cols, board, slots: cells.slice(0, -1), bell: cells[cells.length - 1], rackPlank, box };
}
