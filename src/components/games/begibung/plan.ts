import { last, map } from "lodash-es";
import type { ItemKind } from "./types";
import { Cell, rowCells, RowDimensions } from "./row-cells";

/**
 * Where the rows stand in the courtyard frame. The site group is turned
 * 45°, so local x runs straight across the screen and a point at height y
 * and depth z shows at sy = SY·y − SZ·z. Rows run across (row 0 at the
 * back); the top row carries its labels above the items, the others carry
 * them below, and a band is left between rows for the link ropes. The
 * panel (rule cards, keypad, buttons) lies in front, see `panel-plan.ts`.
 */

export const screenY = Math.sqrt(2 / 3);
export const otherSize = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { item: 0.3, sign: 0.28, dots: 0.4, button: 0.3, key: 0.32, card: 0.3, sub: 0.26 };
export const MIN_SIZE = 0.26;
/** Half depth of an item's footprint. */
export const FOOT = 0.3;
/** Height of each kind of item (world units). */
export const HEIGHT: Record<ItemKind, number> = {
  tamu: 0.8,
  piring: 0.12,
  kobokan: 0.22,
  dulang: 0.34,
  tudung: 0.44,
  tikar: 0.06,
  giliran: 0.32,
};

export interface RowPlan {
  readonly z: number;
  readonly deltaX: number;
  /** Size of the items (they grow with the text so they stay readable). */
  readonly itemScale: number;
  readonly height: number;
  readonly foot: number;
  readonly cells: Cell[];
  readonly isLabelAbove: boolean;
  /** Label centre relative to the item base (height, depth offset). */
  readonly labelY: number;
  readonly labelZ: number;
  readonly signX: number;
  readonly x0: number;
  readonly x1: number;
  readonly up: number;
  readonly down: number;
}

const BAND = 1.05;

const readCellLeftEdge = ({ x, width }: Cell) => x - width / 2;
const readCellRightEdge = ({ x, width }: Cell) => x + width / 2;

/** Lays the rows out from the back; returns the rows and the screen depth below the last one. */
export function planRows(rows: RowDimensions[], textScale: number, isCurrentlyTall: boolean) {
  const lineHeight = SIZE.item * textScale;
  const placeRowBehind = (accumulator: RowPlan[], rowDimensions: RowDimensions, index: number) => {
    const { itemWidth, kind, signWidth } = rowDimensions;
    const deltaX = Math.max(isCurrentlyTall ? 0.8 : 0.95, itemWidth * textScale + 0.24);
    const cells = rowCells(rowDimensions, deltaX, textScale, isCurrentlyTall);
    const itemScale = Math.min(2.2, Math.max(1, (deltaX - 0.1) / 0.85));
    const height = HEIGHT[kind] * itemScale;
    const foot = FOOT * itemScale;
    const isLabelAbove = index === 0;
    const labelY = isLabelAbove ? height + (lineHeight / 2 + 0.06) / screenY + (foot * otherSize) / screenY : 0.03;
    const labelZ = isLabelAbove ? 0 : foot + (lineHeight / 2 + 0.06) / otherSize;
    const up = isLabelAbove ? screenY * labelY + lineHeight / 2 : screenY * height + otherSize * foot;
    const down = isLabelAbove ? otherSize * foot : otherSize * labelZ + lineHeight / 2;
    const previous = last(accumulator);
    const z = previous ? previous.z + (previous.down + BAND + up) / otherSize : 0;
    const x0 = Math.min(...map(cells, readCellLeftEdge));
    const x1 = Math.max(...map(cells, readCellRightEdge));
    const signX = x0 - 0.25 - (signWidth * textScale) / 2;
    return [
      ...accumulator,
      {
        z,
        deltaX,
        itemScale,
        height,
        foot,
        cells,
        isLabelAbove,
        labelY,
        labelZ,
        signX,
        x0: isCurrentlyTall ? x0 : x0 - 0.5 - signWidth * textScale,
        x1,
        up,
        down,
      },
    ];
  };
  const placed = rows.reduce<RowPlan[]>(placeRowBehind, []);
  const lastRow = placed[placed.length - 1];
  const bottom = lastRow ? -otherSize * lastRow.z - lastRow.down : 0;
  const top = placed[0] ? -otherSize * placed[0].z + placed[0].up : 0;
  return { rows: placed, top, bottom, x0: Math.min(...map(placed, "x0")), x1: Math.max(...map(placed, "x1")) };
}

export type RowsPlan = ReturnType<typeof planRows>;

/** Widest row (used to wrap the panel). */
export const rowsWidth = ({ x1, x0 }: RowsPlan) => x1 - x0;
