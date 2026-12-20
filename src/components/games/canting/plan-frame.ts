import { map, max, values } from "lodash-es";
import { CELL_HEIGHT, CELL_WIDTH, UP, textWidth, type ScreenBox, type TextSizes } from "./look";
import type { ClothSpecification, Labels } from "./types";

/**
 * The measures of one gawangan in its own frame (origin at the bottom-left
 * corner of the grid, y up, screen units across): row labels left, clue
 * chips right, column labels and the domain caption below, the codomain
 * caption above the row labels, the sign above the bamboo bar. A twin
 * gawangan shows no captions (the main one already names A and B).
 */

export const GAP = 0.14;

export interface FrameLook {
  readonly cloth: ClothSpecification;
  /** Row numbers at the edge (null: none on this cloth). */
  readonly counts: Record<string, number> | null;
  /** Cell width and height (local units; small on question steps of tall canvases). */
  readonly cellWidth: number;
  readonly cellHeight: number;
  /** Text sizes (already scaled). */
  readonly size: { readonly label: number; readonly chip: number; readonly caption: number; readonly sign: number };
  readonly rowLabelX: number;
  readonly chipX: number;
  /** Captions of A and B shown (main gawangan only). */
  readonly hasCaptions: boolean;
  /** Local heights (below the grid: negative) of the column labels, the domain caption, the top captions (B, chip head); the bar and the sign. */
  readonly columnLabelY: number;
  readonly captionY: number;
  readonly chipHeadY: number;
  readonly barY: number;
  readonly signY: number;
  readonly codomainX: number;
  /** Raised above the sign when the codomain caption would run into it. */
  readonly codomainY: number;
  readonly postX: [number, number];
  /** Extents in screen units relative to the grid origin (x across, y up the screen). */
  readonly extent: ScreenBox;
}

export function frameLook(
  cloth: ClothSpecification,
  counts: Record<string, number> | null,
  labels: Labels,
  text: TextSizes,
  textScale: number,
  hasCaptions: boolean,
  cellScale = 1
): FrameLook {
  const { label, chip, caption } = text;
  const { statusOk, chipHead, captionCodomain, captionDomain, signDefault } = labels;
  const { rows } = cloth;
  const [cellWidth, cellHeight] = [CELL_WIDTH * cellScale, CELL_HEIGHT * cellScale];
  const size = {
    label: label * textScale,
    chip: chip * textScale,
    caption: caption * textScale,
    sign: text.sign * textScale,
  };
  const columns = cloth.columns.length;
  const top = rows.length * cellHeight;
  const measureRowLabel = (row: string) => textWidth(row, size.label);
  const rowWidth = max(map(rows, measureRowLabel)) ?? 0.5;
  const measureCountChip = (count: number) => textWidth(`${count} ${statusOk}`, size.chip);
  const chipWidth = counts
    ? Math.max(max(map(values(counts), measureCountChip)) ?? 0, textWidth(chipHead, size.caption))
    : 0;
  const codomainCaptionWidth = hasCaptions ? textWidth(captionCodomain, size.caption) : 0;
  const domainCaptionWidth = hasCaptions ? textWidth(captionDomain, size.caption) : 0;
  const sign = textWidth(cloth.sign ?? signDefault, size.sign);
  const below1 = GAP + size.label;
  const below2 = hasCaptions ? below1 + GAP * 0.6 + size.caption : below1;
  const barY = top + 0.32;
  const signY = barY + (0.12 + size.sign / 2) / UP;
  const chipHeadY = top + (GAP * 0.5 + size.caption / 2) / UP;
  const left = -GAP - rowWidth;
  const topText = counts || hasCaptions;
  const right = columns * cellWidth + (counts ? GAP + chipWidth : 0.4);
  const gridMid = (columns * cellWidth) / 2;
  const isClash = hasCaptions && left + codomainCaptionWidth + 0.1 > gridMid - sign / 2;
  const codomainY = isClash ? signY + (size.sign / 2 + 0.08 + size.caption / 2) / UP : signY;
  return {
    cloth,
    counts,
    hasCaptions,
    cellWidth,
    cellHeight,
    size,
    rowLabelX: -GAP - rowWidth / 2,
    chipX: columns * cellWidth + GAP + chipWidth / 2,
    columnLabelY: -(GAP + size.label / 2) / UP,
    captionY: -(below1 + GAP * 0.6 + size.caption / 2) / UP,
    chipHeadY,
    barY,
    signY,
    codomainX: left + codomainCaptionWidth / 2,
    codomainY,
    postX: [-0.3, columns * cellWidth + 0.3],
    extent: {
      screenX0: Math.min(left, gridMid - domainCaptionWidth / 2, gridMid - sign / 2),
      screenX1: Math.max(right, left + codomainCaptionWidth, gridMid + domainCaptionWidth / 2, gridMid + sign / 2),
      screenY0: -below2,
      screenY1: Math.max(
        UP * signY + size.sign / 2,
        UP * codomainY + size.caption / 2,
        topText ? UP * chipHeadY + size.caption / 2 : 0
      ),
    },
  };
}

/** The screen box of a frame look placed with its grid origin at local (x, y, z). */
export const placedBox = ({ extent }: FrameLook, x: number, y: number, z: number): ScreenBox => {
  const screenY = UP * y - Math.sqrt(1 / 3) * z;
  return {
    screenX0: x + extent.screenX0,
    screenX1: x + extent.screenX1,
    screenY0: screenY + extent.screenY0,
    screenY1: screenY + extent.screenY1,
  };
};
