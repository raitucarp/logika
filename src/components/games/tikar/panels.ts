import { flatMap, map, max } from "lodash-es";
import { plateSize, type LoomPart, type TextRatios } from "./plan";
import { boundsOf, boxOf, rectangle } from "./shapes";
import { type Box, type Rectangle } from "./shapes-types";

/** The order board and the tool rack around the loom: their measures and the finished plan. */

/** Panel measures at text size `u`: the board (widest and tallest order) and the rack cells. */
export function panelSizes(textRatios: TextRatios, textSize: number) {
  const { slots, bell } = textRatios;
  const lines = max(map(textRatios.board, "length")) ?? 2;
  return {
    // At least the plaques' click padding, so click areas never reach a neighbour.
    gap: Math.max(0.2 * textSize, 0.2),
    /** How far a plaque's click area reaches past its text (plaque.ts pads by 0.35 × 0.22). */
    reach: 0.2,
    pad: 0.15 * textSize,
    boardWidth: ((max(flatMap(textRatios.board)) ?? 4) + 0.4) * textSize,
    boardHeight: lines * textSize + (lines - 1) * 0.1 * textSize + 0.3 * textSize,
    cellWidth: (max([...slots, bell]) ?? 4) * textSize,
    columnGap: Math.max(0.4, 0.4 * textSize),
    rowGap: Math.max(0.24, 0.25 * textSize),
  };
}

export interface Plan {
  readonly textSize: number;
  readonly plate: number;
  readonly loom: LoomPart["loom"];
  readonly rows: Rectangle[];
  readonly columns: Rectangle[];
  /** Spot of the order board; its plank stands on the yard at the spot's bottom. */
  readonly board: Rectangle;
  readonly slots: Rectangle[];
  readonly bell: Rectangle;
  readonly rackPlank: Rectangle;
  readonly box: Box;
}

/** A plan from the loom, the board spot and the rack cells (slots, then the bell). */
export function finish(part: LoomPart, board: Rectangle, cells: Rectangle[], pad: number): Plan {
  const cellBox = boxOf(map(cells, boundsOf));
  const rackPlank = rectangle(
    (cellBox.screenX0 + cellBox.screenX1) / 2,
    (cellBox.screenY0 + cellBox.screenY1) / 2,
    cellBox.screenX1 - cellBox.screenX0 + 2 * pad,
    cellBox.screenY1 - cellBox.screenY0 + 2 * pad
  );
  const { textSize, loom, rows, columns, solid } = part;
  const box = boxOf(map([...solid, board, rackPlank], boundsOf));
  return {
    textSize,
    plate: plateSize(textSize),
    loom,
    rows,
    columns,
    board,
    slots: cells.slice(0, -1),
    bell: cells[cells.length - 1],
    rackPlank,
    box,
  };
}
