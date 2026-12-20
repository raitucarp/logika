import { flatMap, map, max, range } from "lodash-es";
import { BEAM, MATERIAL_Y, toScreen } from "./layout";
import { boundsOf, boxOf, cornersOf, rectangle } from "./shapes";
import { type Rectangle } from "./shapes-types";
import type { Point } from "./shapes-types";
import { loomOutline } from "./plan-helpers";

type ToScreen = ReturnType<typeof toScreen>;

/**
 * The yard's composition in screen units (x right, y up), shared by every
 * screen shape. The row and column plates lie along their rows and columns
 * beyond the beams and the axis names along the beams beyond the plates, so
 * the loom needs no room beside its corners; tall.ts and wide.ts then place
 * the order board and the tool rack around it. Every text shares one size `u`
 * (see forms.ts). Pure: text widths come in as ratios (a sprite of size u is
 * u tall and ratio · u wide).
 */

export interface TextRatios {
  readonly members: number[];
  /** Widest cursor sign ⟨x, y⟩. */
  readonly pair: number;
  /** Lines of each order's board. */
  readonly board: number[][];
  /** Axis names: one line, and the same split into lines. */
  readonly rows: { readonly one: number; readonly split: number[] };
  readonly columns: { readonly one: number; readonly split: number[] };
  /** Every plaque a rack slot may show (tools and readings). */
  readonly slots: number[];
  readonly slotCount: number;
  readonly bell: number;
}

/** Glyph height over sprite height (64 px font on a 96 px tall canvas). */
export const GLYPH = 64 / 96;
/** Visible pill of a text sprite of size 1: its canvas has a 4 px margin. */
const PILL = { width: 8 / 96, height: 88 / 96 };
/** Screen length of one world unit along a row or column. */
const UNIT = Math.sqrt(2 / 3);
/** Screen distance between neighbouring rows (or columns), across them. */
const ROW_SPACING = Math.SQRT1_2;
/** Outer edge of the beams, where the plates start. */
const PLATE_IN = BEAM + 0.25 - 0.18;
const TILT = Math.PI / 6;

const pill = (centerX: number, centerY: number, ratio: number, textSize: number, rotation = 0) =>
  rectangle(centerX, centerY, (ratio - PILL.width) * textSize, PILL.height * textSize, rotation);

type Axis = "row" | "col";

/** Ground point of the centre of a plate `len` long; it lies along its row (or column) beyond the beam. */
export const plateSpot = (axis: Axis, index: number, length: number): [number, number, number] => {
  const out = PLATE_IN - (length / 2 + 0.04) / UNIT;
  return axis === "row" ? [out, MATERIAL_Y, index] : [index, MATERIAL_Y, out];
};
/** Screen turn of row plates and column plates (they read along their row or column). */
export const plateTilt = (axis: Axis) => (axis === "row" ? -TILT : TILT);

/** Plates use tight sprites (see tight.ts): a 64 px font on a 74 px canvas with 14 px side padding. */
export const TIGHT = { pill: 70 / 74, glyph: 64 / 74, padWidth: 4 / 74 };
/** Width ratio of a tight sprite, from the ratio of the ordinary sprite of the same text. */
const tightRatio = (ratio: number) => (96 * ratio - 29.6) / 74;

/** Plate size: glyphs as tall as the other texts, but never thicker than the gap between two rows. */
export const plateSize = (textSize: number) =>
  Math.min((textSize * GLYPH) / TIGHT.glyph, (ROW_SPACING - 0.03) / TIGHT.pill);

/** The loom on screen: its outline, the plates, and the cursor signs over the first row and column. */
export function loomRectangles(memberCount: number, textRatios: TextRatios, textSize: number) {
  const { members, pair } = textRatios;
  const plateHeight = plateSize(textSize);
  const plates = (axis: Axis) => {
    const createPlate = (index: number) => {
      const length = (tightRatio(members[index]) - TIGHT.padWidth) * plateHeight;
      const screenPoint = toScreen(...plateSpot(axis, index, length));
      return rectangle(screenPoint.screenX, screenPoint.screenY, length, TIGHT.pill * plateHeight, plateTilt(axis));
    };
    return map(range(memberCount), createPlate);
  };
  const createCursor = (index: number) => {
    const createCursorPill = ({ screenX, screenY }: ToScreen) => pill(screenX, screenY, pair, textSize);
    return map([toScreen(index, MATERIAL_Y + 0.85, 0), toScreen(0, MATERIAL_Y + 0.85, index)], createCursorPill);
  };
  const cursors = flatMap(range(memberCount), createCursor);
  return { outline: loomOutline(memberCount), rowPlates: plates("row"), columnPlates: plates("col"), cursors };
}

/**
 * An axis name along its beam, beyond the plates: one line when it fits the
 * beam (unless `split`), else its parts stacked, which are shorter and slide
 * further from the loom's top corner.
 */
function axisName(
  memberCount: number,
  name: TextRatios["rows"],
  plates: Rectangle[],
  textSize: number,
  axis: Axis,
  slide: number,
  isSplit: boolean
) {
  const { one, split } = name;
  const beamLength = (memberCount + 0.7) * UNIT;
  const lines = !isSplit && (one - PILL.width) * textSize <= beamLength + 0.4 ? [one] : split;
  const rotation = axis === "row" ? TILT : -TILT;
  const normal = { x: -Math.sin(rotation), y: Math.cos(rotation) };
  // Centred on the beam, then slid toward its outer end so the inner end keeps low, clear of the board.
  const length = (max(lines) ?? 1) * textSize;
  const along = (memberCount - 1) / 2 + (slide * Math.max(0, beamLength - length)) / 2 / UNIT;
  const mid = axis === "row" ? toScreen(BEAM + 0.25, MATERIAL_Y, along) : toScreen(along, MATERIAL_Y, BEAM + 0.25);
  const reach = (rectangle: Rectangle) => {
    const measureCornerReach = ({ x, y }: Point) => (x - mid.screenX) * normal.x + (y - mid.screenY) * normal.y;
    return max(map(cornersOf(rectangle), measureCornerReach)) ?? 0;
  };
  const base = Math.max(0.3, max(map(plates, reach)) ?? 0) + 0.12 * textSize;
  const height = PILL.height * textSize;
  const createNamePill = (ratio: number, index: number) => {
    const distance = base + (lines.length - 1 - index) * (height + 0.06 * textSize) + height / 2;
    return pill(mid.screenX + normal.x * distance, mid.screenY + normal.y * distance, ratio, textSize, rotation);
  };
  return map(lines, createNamePill);
}

/** The loom with its plates, names and hover signs, and the obstacles the panels must keep clear of. */
export function loomPart(
  memberCount: number,
  textRatios: TextRatios,
  textSize: number,
  slide: number,
  isCurrentlySplit = false
) {
  const loom = loomRectangles(memberCount, textRatios, textSize);
  const rows = axisName(memberCount, textRatios.rows, loom.rowPlates, textSize, "row", slide, isCurrentlySplit);
  const columns = axisName(
    memberCount,
    textRatios.columns,
    loom.columnPlates,
    textSize,
    "col",
    slide,
    isCurrentlySplit
  );
  const solid = [...loom.outline, ...loom.rowPlates, ...loom.columnPlates, ...loom.cursors, ...rows, ...columns];
  return { textSize, loom, rows, columns, solid, bounds: boxOf(map(solid, boundsOf)) };
}

export type LoomPart = ReturnType<typeof loomPart>;
