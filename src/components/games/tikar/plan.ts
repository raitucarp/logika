import { flatMap, map, max, memoize, range } from "lodash-es";
import { BEAM, MAT_Y, toScreen } from "./layout";
import { boundsOf, boxOf, cornersOf, point, rect, type Rect } from "./shapes";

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

/** Plates use tight sprites (see tight.ts): a 64 px font on a 74 px canvas with 14 px side padding. */
export const TIGHT = { pill: 70 / 74, glyph: 64 / 74, padW: 4 / 74 };
/** Width ratio of a tight sprite, from the ratio of the ordinary sprite of the same text. */
const tightRatio = (r: number) => (96 * r - 29.6) / 74;

/** Plate size: glyphs as tall as the other texts, but never thicker than the gap between two rows. */
export const plateSize = (u: number) => Math.min((u * GLYPH) / TIGHT.glyph, (ROW_SPACING - 0.03) / TIGHT.pill);

/** Screen points outlining the loom bed, its beams and posts. */
const loomOutline = memoize((n: number) => {
  const at = (x: number, y: number, z: number) => {
    const s = toScreen(x, y, z);
    return point(s.sx, s.sy);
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

/**
 * An axis name along its beam, beyond the plates: one line when it fits the
 * beam (unless `split`), else its parts stacked, which are shorter and slide
 * further from the loom's top corner.
 */
function axisName(n: number, name: TextRatios["rows"], plates: Rect[], u: number, axis: "row" | "col", slide: number, split: boolean) {
  const beamLen = (n + 0.7) * UNIT;
  const lines = !split && (name.one - PILL.w) * u <= beamLen + 0.4 ? [name.one] : name.split;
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

/** The loom with its plates, names and hover signs, and the obstacles the panels must keep clear of. */
export function loomPart(n: number, t: TextRatios, u: number, slide: number, split = false) {
  const loom = loomRects(n, t, u);
  const rows = axisName(n, t.rows, loom.rowPlates, u, "row", slide, split);
  const cols = axisName(n, t.cols, loom.colPlates, u, "col", slide, split);
  const solid = [...loom.outline, ...loom.rowPlates, ...loom.colPlates, ...loom.cursors, ...rows, ...cols];
  return { u, loom, rows, cols, solid, bounds: boxOf(map(solid, boundsOf)) };
}

export type LoomPart = ReturnType<typeof loomPart>;
