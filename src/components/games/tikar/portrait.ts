import { chunk, flatMap, map, max, memoize, min, range } from "lodash-es";
import { BEAM, MAT_Y, toScreen } from "./layout";
import { across, boundsOf, boxOf, cornersOf, outline, pointBox, rect, type Rect } from "./shapes";

/**
 * Phone (portrait) composition, in screen units (x right, y up). The row and
 * column plates lie along their rows and columns beyond the beams, the axis
 * names lie along the beams beyond the plates, the order board stands above
 * the loom and the tool rack is a two-column plank below it. Every text
 * shares one size `u`, the smallest that reads at 12 CSS px on the reference
 * phone canvas. Pure: text widths come in as ratios (a sprite of size u is
 * u tall and ratio · u wide).
 */

export interface TextRatios {
  members: number[];
  /** Widest cursor sign ⟨x, y⟩. */
  pair: number;
  /** Lines of each order's board. */
  board: number[][];
  /** Axis names: one line, and the same split into lines. */
  rows: { one: number; split: number[] };
  cols: { one: number; split: number[] };
  /** Every plaque a rack slot may show (tools and readings). */
  slots: number[];
  slotCount: number;
  bell: number;
}

/** Glyph height over sprite height (64 px font on a 96 px tall canvas). */
export const GLYPH = 64 / 96;
/** Visible pill of a text sprite of size 1: its canvas has a 4 px margin. */
const PILL = { w: 8 / 96, h: 88 / 96 };
/** Screen length of one world unit along a row or column. */
const UNIT = Math.sqrt(2 / 3);
/** Screen distance between neighbouring rows (or columns), across them. */
const ROW_SPACING = Math.SQRT1_2;
/** Outer edge of the beams, where the plates start. */
const PLATE_IN = BEAM + 0.25 - 0.18;
const TILT = Math.PI / 6;

const pill = (cx: number, cy: number, ratio: number, u: number, rot = 0) => rect(cx, cy, (ratio - PILL.w) * u, PILL.h * u, rot);

/** Ground point of the centre of a plate `len` long; it lies along its row (or column) beyond the beam. */
export const plateSpot = (axis: "row" | "col", i: number, len: number): [number, number, number] => {
  const out = PLATE_IN - (len / 2 + 0.04) / UNIT;
  return axis === "row" ? [out, MAT_Y, i] : [i, MAT_Y, out];
};
/** Screen turn of row plates and column plates (they read along their row or column). */
export const plateTilt = (axis: "row" | "col") => (axis === "row" ? -TILT : TILT);

/** Plates use tight sprites (see tight.ts): a 64 px font on a 74 px canvas with 18 px side padding. */
export const TIGHT = { pill: 70 / 74, glyph: 64 / 74, padW: 4 / 74 };
/** Width ratio of a tight sprite, from the ratio of the ordinary sprite of the same text. */
const tightRatio = (r: number) => (96 * r - 21.6) / 74;

/** Plate size: glyphs as tall as the other texts, but never thicker than the gap between two rows. */
export const plateSize = (u: number) => Math.min((u * GLYPH) / TIGHT.glyph, (ROW_SPACING - 0.03) / TIGHT.pill);

/** Screen points outlining the loom bed, its beams and posts. */
const loomOutline = memoize((n: number) => {
  const at = (x: number, y: number, z: number) => {
    const s = toScreen(x, y, z);
    return pointBox(s.sx, s.sy);
  };
  const [lo, hi] = [-0.99, n - 0.01];
  const steps = map(range(13), (k) => lo + ((hi - lo) * k) / 12);
  const bed = flatMap([-0.44, -0.12], (y) => flatMap(steps, (s) => [at(s, y, lo), at(s, y, hi), at(lo, y, s), at(hi, y, s)]));
  const [mid, half] = [(n - 1) / 2, (n + 0.7) / 2];
  const along = map(range(13), (k) => mid - half + (2 * half * k) / 12);
  const beams = flatMap([-0.07, 0.19], (y) => flatMap(along, (s) => [at(BEAM + 0.25, y, s), at(s, y, BEAM + 0.25)]));
  const posts = [at(BEAM + 0.25, 0.21, -0.6), at(BEAM + 0.25, 0.21, n - 0.4), at(n - 0.4, 0.21, BEAM + 0.25)];
  return [...bed, ...beams, ...posts];
});

/** The loom on screen: its outline, the plates, and the cursor signs over the first row and column. */
export function loomRects(n: number, t: TextRatios, u: number) {
  const p = plateSize(u);
  const plates = (axis: "row" | "col") =>
    map(range(n), (i) => {
      const len = (tightRatio(t.members[i]) - TIGHT.padW) * p;
      const s = toScreen(...plateSpot(axis, i, len));
      return rect(s.sx, s.sy, len, TIGHT.pill * p, plateTilt(axis));
    });
  const cursors = flatMap(range(n), (i) =>
    map([toScreen(i, MAT_Y + 0.85, 0), toScreen(0, MAT_Y + 0.85, i)], (s) => pill(s.sx, s.sy, t.pair, u))
  );
  return { outline: loomOutline(n), rowPlates: plates("row"), colPlates: plates("col"), cursors };
}

/** An axis name along its beam, beyond the plates: one line when it fits the beam, else its parts stacked. */
function axisName(n: number, name: TextRatios["rows"], plates: Rect[], u: number, axis: "row" | "col", slide: number) {
  const beamLen = (n + 0.7) * UNIT;
  const lines = (name.one - PILL.w) * u <= beamLen + 0.4 ? [name.one] : name.split;
  const rot = axis === "row" ? TILT : -TILT;
  const nrm = { x: -Math.sin(rot), y: Math.cos(rot) };
  // Centred on the beam, then slid toward its outer end so the inner end keeps low, clear of the board.
  const len = (max(lines) ?? 1) * u;
  const along = (n - 1) / 2 + (slide * Math.max(0, beamLen - len)) / 2 / UNIT;
  const mid = axis === "row" ? toScreen(BEAM + 0.25, MAT_Y, along) : toScreen(along, MAT_Y, BEAM + 0.25);
  const reach = (r: Rect) => max(map(cornersOf(r), (p) => (p.x - mid.sx) * nrm.x + (p.y - mid.sy) * nrm.y)) ?? 0;
  const base = Math.max(0.3, max(map(plates, reach)) ?? 0) + 0.12 * u;
  const h = PILL.h * u;
  return map(lines, (ratio, k) => {
    const d = base + (lines.length - 1 - k) * (h + 0.06 * u) + h / 2;
    return pill(mid.sx + nrm.x * d, mid.sy + nrm.y * d, ratio, u, rot);
  });
}

/** Lays out every panel for text size `u`; `slide` (0–1) moves the axis names toward the outer beam ends. */
export function planPortrait(n: number, t: TextRatios, u: number, slide = 0) {
  const loom = loomRects(n, t, u);
  const rows = axisName(n, t.rows, loom.rowPlates, u, "row", slide);
  const cols = axisName(n, t.cols, loom.colPlates, u, "col", slide);
  const solid = [...loom.outline, ...flatMap([...loom.rowPlates, ...loom.colPlates, ...loom.cursors, ...rows, ...cols], outline)];
  const [gap, lineGap] = [0.2 * u, 0.1 * u];
  const lines = max(map(t.board, "length")) ?? 2;
  const boardW = ((max(flatMap(t.board)) ?? 4) + 0.4) * u;
  const boardH = lines * u + (lines - 1) * lineGap + 0.3 * u;
  const boardBase = (max(map(across(solid, -boardW / 2, boardW / 2), "sy1")) ?? 0) + gap;
  const board = rect(0, boardBase + boardH / 2, boardW, boardH);

  // The rack: slots then the bell, two per row, hung under the loom's front corner.
  const cellW = (max([...t.slots, t.bell]) ?? 4) * u;
  const [colGap, rowGap] = [Math.max(0.4, 0.4 * u), Math.max(0.28, 0.25 * u)];
  const groups = chunk(range(t.slotCount + 1), 2);
  const spans = (g: number[]): [number, number][] =>
    g.length > 1 ? [[-colGap / 2 - cellW, -colGap / 2], [colGap / 2, colGap / 2 + cellW]] : [[-cellW / 2, cellW / 2]];
  const first = (min(flatMap(spans(groups[0]), ([a, b]) => map(across(solid, a, b), "sy0"))) ?? 0) - gap - 0.15 * u;
  const cells = flatMap(groups, (g, r) => map(spans(g), ([a, b]) => rect((a + b) / 2, first - u / 2 - r * (u + rowGap), cellW, u)));
  const cellBox = boxOf(map(cells, boundsOf));
  const pad = 0.15 * u;
  const rackPlank = rect(0, (cellBox.sy0 + cellBox.sy1) / 2, cellBox.sx1 - cellBox.sx0 + 2 * pad, cellBox.sy1 - cellBox.sy0 + 2 * pad);
  const box = boxOf([...solid, boundsOf(board), boundsOf(rackPlank)]);
  return { u, plate: plateSize(u), loom, rows, cols, board, slots: cells.slice(0, t.slotCount), bell: cells[t.slotCount], rackPlank, box };
}

export type Plan = ReturnType<typeof planPortrait>;
