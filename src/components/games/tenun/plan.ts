import { clamp, map, max, range } from "lodash-es";
import { portraitView } from "./frame";
import { CARD_SCALE, FLOOR, type Extents } from "./layout";
import { BENCH_SCALE, COLUMN_GAP, GAP, screenY, size, textPixels, zAt, type Dimensions } from "./plan-parts";
import { createToolRows } from "./tool-rows";

/**
 * The portrait (phone) arrangement of the workshop, top to bottom: the
 * order card (its title over the small board, the wanted threads beside it),
 * the bench sign row, the enlarged workbench, then the stations in one row
 * (or two: tools, then the rack and the counter buttons, Urai behind Antar). Site-local x runs across
 * the screen; a point at height y and depth z shows at sy = SY·y − SZ·z.
 */

/** The plan for text scale `k` when a row or title may span `room` screen units. */
export function portraitPlan(
  extension: Extents,
  dimensions: Dimensions,
  tools: number,
  textScale: number,
  room: number
) {
  const { column, columnLines, title, tool, antar, urai, who, what } = dimensions;
  const { width: otherWidth, depth } = extension;
  const benchScale = BENCH_SCALE;
  const spoolDeltaX = Math.max(0.9, 0.55 * textScale);
  const benchWidth = otherWidth * benchScale + 0.22;
  const benchDepth = depth * benchScale + 0.22;
  const benchTop = -screenY * 0.18 + (size * benchDepth) / 2 + 0.1 + 0.17 * textScale;
  const benchFoot = -screenY * 0.3 - (size * benchDepth) / 2 - 0.05;

  const signScreenY = benchTop + GAP + 0.16 * textScale;

  // Order card: small board on its table, the wanted threads in a column beside it, the title above.
  const tableWidth = otherWidth * CARD_SCALE + 0.4;
  const tableDepth = depth * CARD_SCALE + 0.4;
  const columnWidth = column * textScale;
  const bodyWidth = tableWidth + COLUMN_GAP + columnWidth;
  const cardX = -bodyWidth / 2 + tableWidth / 2;
  const footRelation = -size * (tableDepth / 2) - 0.06;
  const topRelation = screenY * 1.06 + size * (depth * CARD_SCALE * 0.36 + 0.3) + 0.14 * textScale;
  const step = 0.36 * textScale;
  const columnHeight = (columnLines - 1) * step + 0.32 * textScale;
  const midRelation = (footRelation + topRelation) / 2;
  const baseScreenY = signScreenY + 0.16 * textScale + GAP - Math.min(footRelation, midRelation - columnHeight / 2);
  const cardZ = zAt(FLOOR, baseScreenY);
  const wide = max([benchWidth, bodyWidth, room]) ?? room;
  const isSplit = title * textScale > wide;
  const titleFoot = Math.max(topRelation, midRelation + columnHeight / 2) + GAP;
  const createTitle = (lineIndex: number) => titleFoot + 0.15 * textScale + lineIndex * step;
  const titles = map(isSplit ? [1, 0] : [0], createTitle);
  /** Card-local spot of column line i of n (y 1.2 above the card's base). */
  const columnAt = (index: number, lineCount: number) => ({
    x: tableWidth / 2 + COLUMN_GAP + columnWidth / 2,
    y: 1.2,
    z: (screenY * 1.2 - (midRelation + ((lineCount - 1) / 2 - index) * step)) / size,
  });
  const titleAt = (index: number) => ({ x: -cardX, y: 1.2, z: (screenY * 1.2 - titles[index]) / size });
  const { width, rowWidth, rows, placed, spotOf, button } = createToolRows({
    tool,
    textScale,
    dimensions,
    spoolDeltaX,
    antar,
    urai,
    tools,
    wide,
    benchFoot,
  });
  const half =
    (max([
      benchWidth,
      bodyWidth,
      isSplit ? Math.max(who, what) * textScale : title * textScale,
      ...map(rows, rowWidth),
    ]) ?? wide) / 2;

  return {
    textScale,
    benchScale,
    isSplit,
    card: { x: cardX, z: cardZ, columnAt, titleAt },
    sign: { sy: signScreenY, z: zAt(1, signScreenY) },
    spotOf,
    urai: button("urai", -1),
    antar: button("antar", 1),
    spoolDeltaX,
    /** Station sign lines (card-local y of the glyph line and the name line). */
    toolSignY: [(screenY * 0.3 + 0.46 * textScale) / screenY, (screenY * 0.3 + 0.14 * textScale) / screenY],
    rackSignY: (screenY * 1.06 + 0.34 * textScale) / screenY,
    rackWidth: width("rack"),
    buttonSignY: (screenY * 0.62 + 0.15 * textScale) / screenY,
    /** Estimated screen box of the whole arrangement. */
    box: {
      screenX0: -half,
      screenX1: half,
      screenY0: placed.top + GAP,
      screenY1: baseScreenY + titles[titles.length - 1] + 0.15 * textScale,
    },
    bounds: {
      x0: -half - 0.9,
      x1: half + 0.9,
      z0: cardZ - tableDepth / 2 - 1.2,
      z1: placed.spots.length ? zAt(FLOOR, placed.top) + 1.4 : benchDepth,
    },
  };
}

export type PortraitPlan = ReturnType<typeof portraitPlan>;

/**
 * The plan for a w × h canvas: the text scale follows the zoom so labels keep
 * their pixel size, and the zoom follows the plan (a few rounds settle it).
 */
export function solvePortrait(
  extension: Extents,
  dimensions: Dimensions,
  tools: number,
  width: number,
  height: number
) {
  const plan = (ppu: number) =>
    portraitPlan(extension, dimensions, tools, clamp(textPixels(width) / ppu, 1, 3), (width - 8) / ppu);
  const refineZoom = (total: number) => portraitView(plan(total).box, width, height).ppu;
  const ppu = range(6).reduce(refineZoom, 38);
  return plan(ppu);
}
