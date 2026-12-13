import { clamp, map, max, min, minBy, range, reduce } from "lodash-es";
import { BAG_STEP, LOOK, bagTop, project, type Anchor, type Proj } from "./framing";

/**
 * Camera framing for any canvas, pure math: the playable floor (outer walls
 * cropped), every label and the pilgrim's bag fit between the HUD band at the
 * top and the buttons at the bottom; text is sized in CSS px from the real
 * canvas, so it stays readable on phones and does not balloon on desktops.
 */

export interface Canvas {
  w: number;
  h: number;
}

export interface Box {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

/** Canvases narrower than this (width / height) get a turned courtyard. */
export const PORTRAIT_ASPECT = 1.1;
const MARGIN = 0.2;
/** The engine widens narrow views by 1.25 / aspect; framing divides it back out. */
const ENGINE_WIDEN = 1.25;
/** Landscape only: the "Peta babak" / "Ulangi babak" buttons fill this bottom-right box (CSS px). */
const BUTTONS_PX = { w: 240, h: 56 };
const EDGE_PX = 6;

/** HUD band (top) and button band (bottom) in CSS px; landscape buttons are a corner box instead. */
export const bandsPx = (c: Canvas) =>
  c.w / c.h < PORTRAIT_ASPECT ? { top: c.w < 500 ? 108 : 84, bottom: 52 } : { top: 96, bottom: 0 };

/** Glyph size (CSS px) of in-world text: grows with the view, at least 12, capped by the canvas height. */
export const textPx = (c: Canvas, ppu: number) => clamp(ppu * 0.32, 12, clamp(0.026 * c.h, 12, 18));

/** Bag scale that keeps its relics apart once their number tags are `h` tall. */
export const bagGrow = (h: number) => Math.max(1, (h * 1.35) / BAG_STEP);

function frameBox(proj: Proj, cols: number, rows: number, anchors: Anchor[], h: number): Box {
  const corners = map(
    [
      [0.5, 0.5],
      [cols - 1.5, 0.5],
      [0.5, rows - 1.5],
      [cols - 1.5, rows - 1.5],
    ],
    ([x, z]) => project(proj, x, 0, z)
  );
  const tops = map(anchors, (a) => project(proj, a.x, LOOK[a.kind].y, a.z).sy + h / 2);
  const bags = map(anchors, (a) => project(proj, a.x, bagTop(bagGrow(h)), a.z).sy);
  return {
    sx0: min(map(corners, "sx")) ?? 0,
    sx1: max(map(corners, "sx")) ?? 1,
    sy0: min(map(corners, "sy")) ?? 0,
    sy1: max([...map(corners, "sy"), ...tops, ...bags]) ?? 1,
  };
}

export interface View {
  proj: Proj;
  /** Ground point under the screen centre and the half height to hand the stage. */
  center: { x: number; z: number };
  halfHeight: number;
  /** Screen centre and visible half height (courtyard units), CSS px per unit. */
  sx: number;
  sy: number;
  half: number;
  ppu: number;
  /** Label sprite height (courtyard units). */
  h: number;
  /** Where labels may go, and the landscape button box they must avoid. */
  band: Box;
  buttons: Box[];
}

export function solveView(proj: Proj, cols: number, rows: number, anchors: Anchor[], c: Canvas): View {
  const aspect = c.w / c.h;
  const bands = bandsPx(c);
  const usable = (c.h - bands.top - bands.bottom) / c.h;
  const step = (ppu: number) => {
    const h = (textPx(c, ppu) * 1.5) / ppu;
    const box = frameBox(proj, cols, rows, anchors, h);
    const half = Math.max((box.sx1 - box.sx0 + 2 * MARGIN) / 2 / aspect, (box.sy1 - box.sy0 + 2 * MARGIN) / 2 / usable);
    return { h, box, half, ppu: c.h / (2 * half) };
  };
  const fit = reduce(range(6), (acc) => step(acc.ppu), step(40));
  const { half, ppu, box } = fit;
  const sx = (box.sx0 + box.sx1) / 2;
  const sy = (box.sy0 + box.sy1) / 2 + (half * (bands.top - bands.bottom)) / c.h;
  const right = sx + half * aspect;
  const bottom = sy - half;
  return {
    proj,
    center: { x: (Math.SQRT2 * sx - Math.sqrt(6) * sy) / 2, z: (-Math.SQRT2 * sx - Math.sqrt(6) * sy) / 2 },
    halfHeight: aspect < PORTRAIT_ASPECT ? (half * aspect) / ENGINE_WIDEN : half,
    sx,
    sy,
    half,
    ppu,
    h: fit.h,
    band: {
      sx0: sx - half * aspect + EDGE_PX / ppu,
      sx1: right - EDGE_PX / ppu,
      sy0: bottom + bands.bottom / ppu,
      sy1: sy + half - bands.top / ppu,
    },
    buttons: bands.bottom ? [] : [{ sx0: right - BUTTONS_PX.w / ppu, sx1: right, sy0: bottom, sy1: bottom + BUTTONS_PX.h / ppu }],
  };
}

/** Projection for a canvas: the diamond when wide, else the turn that shows the courtyard largest. */
export function pickView(cols: number, rows: number, anchors: Anchor[], c: Canvas): View {
  if (c.w / c.h >= PORTRAIT_ASPECT) return solveView("iso", cols, rows, anchors, c);
  const views = map([0, 1] as const, (t) => solveView(t, cols, rows, anchors, c));
  return minBy(views, "half") ?? views[0];
}
