import { map, max, values } from "lodash-es";
import { CELL_H, CELL_W, UP, textWidth, type ScreenBox, type TextSizes } from "./look";
import type { ClothSpec, Labels } from "./types";

/**
 * The measures of one gawangan in its own frame (origin at the bottom-left
 * corner of the grid, y up, screen units across): row labels left, clue
 * chips right, column labels and the domain caption below, the codomain
 * caption above the row labels, the sign above the bamboo bar. A twin
 * gawangan shows no captions (the main one already names A and B).
 */

export const GAP = 0.14;

export interface FrameLook {
  cloth: ClothSpec;
  /** Row numbers at the edge (null: none on this cloth). */
  counts: Record<string, number> | null;
  /** Cell width and height (local units; small on question steps of tall canvases). */
  cw: number;
  ch: number;
  /** Text sizes (already scaled). */
  size: { label: number; chip: number; caption: number; sign: number };
  rowLabelX: number;
  chipX: number;
  /** Captions of A and B shown (main gawangan only). */
  captions: boolean;
  /** Local heights (below the grid: negative) of the column labels, the domain caption, the top captions (B, chip head); the bar and the sign. */
  colLabelY: number;
  captionY: number;
  chipHeadY: number;
  barY: number;
  signY: number;
  codomainX: number;
  /** Raised above the sign when the codomain caption would run into it. */
  codomainY: number;
  postX: [number, number];
  /** Extents in screen units relative to the grid origin (x across, y up the screen). */
  ext: ScreenBox;
}

export function frameLook(cloth: ClothSpec, counts: Record<string, number> | null, labels: Labels, text: TextSizes, u: number, captions: boolean, g = 1): FrameLook {
  const [cw, ch] = [CELL_W * g, CELL_H * g];
  const size = { label: text.label * u, chip: text.chip * u, caption: text.caption * u, sign: text.sign * u };
  const cols = cloth.cols.length;
  const top = cloth.rows.length * ch;
  const rowW = max(map(cloth.rows, (r) => textWidth(r, size.label))) ?? 0.5;
  const chipW = counts ? Math.max(max(map(values(counts), (n) => textWidth(`${n} ${labels.statusOk}`, size.chip))) ?? 0, textWidth(labels.chipHead, size.caption)) : 0;
  const capB = captions ? textWidth(labels.captionCodomain, size.caption) : 0;
  const capA = captions ? textWidth(labels.captionDomain, size.caption) : 0;
  const sign = textWidth(cloth.sign ?? labels.signDefault, size.sign);
  const below1 = GAP + size.label;
  const below2 = captions ? below1 + GAP * 0.6 + size.caption : below1;
  const barY = top + 0.32;
  const signY = barY + (0.12 + size.sign / 2) / UP;
  const chipHeadY = top + (GAP * 0.5 + size.caption / 2) / UP;
  const left = -GAP - rowW;
  const topText = counts || captions;
  const right = cols * cw + (counts ? GAP + chipW : 0.4);
  const gridMid = (cols * cw) / 2;
  const clash = captions && left + capB + 0.1 > gridMid - sign / 2;
  const codomainY = clash ? signY + (size.sign / 2 + 0.08 + size.caption / 2) / UP : signY;
  return {
    cloth,
    counts,
    captions,
    cw,
    ch,
    size,
    rowLabelX: -GAP - rowW / 2,
    chipX: cols * cw + GAP + chipW / 2,
    colLabelY: -(GAP + size.label / 2) / UP,
    captionY: -(below1 + GAP * 0.6 + size.caption / 2) / UP,
    chipHeadY,
    barY,
    signY,
    codomainX: left + capB / 2,
    codomainY,
    postX: [-0.3, cols * cw + 0.3],
    ext: {
      sx0: Math.min(left, gridMid - capA / 2, gridMid - sign / 2),
      sx1: Math.max(right, left + capB, gridMid + capA / 2, gridMid + sign / 2),
      sy0: -below2,
      sy1: Math.max(UP * signY + size.sign / 2, UP * codomainY + size.caption / 2, topText ? UP * chipHeadY + size.caption / 2 : 0),
    },
  };
}

/** The screen box of a frame look placed with its grid origin at local (x, y, z). */
export const placedBox = (look: FrameLook, x: number, y: number, z: number): ScreenBox => {
  const sy = UP * y - Math.sqrt(1 / 3) * z;
  return { sx0: x + look.ext.sx0, sx1: x + look.ext.sx1, sy0: sy + look.ext.sy0, sy1: sy + look.ext.sy1 };
};
