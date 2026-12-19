import { clamp, map, max, min, minBy, range, reduce } from "lodash-es";
import { BAG_STEP, LOOK, bagTop, project, type Anchor, type Proj } from "./framing";

/**
 * Camera framing for any canvas, pure math: the playable floor (outer walls
 * cropped), every label and the pilgrim's bag fit between the HUD band at the
 * top and the buttons at the bottom; text is sized in CSS px from the real
 * canvas, so it stays readable on phones and does not balloon on desktops.
 */

export interface Canvas {
  readonly w: number;
  readonly h: number;
}

export interface Box {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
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
export const bandsPx = ({ w, h }: Canvas) =>
  w / h < PORTRAIT_ASPECT ? { top: w < 500 ? 108 : 84, bottom: 52 } : { top: 96, bottom: 0 };

/** Glyph size (CSS px) of in-world text: grows with the view, at least 12, capped by the canvas height. */
export const textPx = ({ h }: Canvas, ppu: number) => clamp(ppu * 0.32, 12, clamp(0.026 * h, 12, 18));

/** Bag scale that keeps its relics apart once their number tags are `h` tall. */
export const bagGrow = (height: number) => Math.max(1, (height * 1.35) / BAG_STEP);

function frameBox(proj: Proj, cols: number, rows: number, anchors: Anchor[], height: number): Box {
  const corners = map(
    [
      [0.5, 0.5],
      [cols - 1.5, 0.5],
      [0.5, rows - 1.5],
      [cols - 1.5, rows - 1.5],
    ],
    ([x, z]) => project(proj, x, 0, z)
  );
  const tops = map(anchors, ({ x, kind, z }) => project(proj, x, LOOK[kind].y, z).sy + height / 2);
  const bags = map(anchors, ({ x, z }) => project(proj, x, bagTop(bagGrow(height)), z).sy);
  return {
    sx0: min(map(corners, "sx")) ?? 0,
    sx1: max(map(corners, "sx")) ?? 1,
    sy0: min(map(corners, "sy")) ?? 0,
    sy1: max([...map(corners, "sy"), ...tops, ...bags]) ?? 1,
  };
}

export interface View {
  readonly proj: Proj;
  /** Ground point under the screen centre and the half height to hand the stage. */
  readonly center: { readonly x: number; readonly z: number };
  readonly halfHeight: number;
  /** Screen centre and visible half height (courtyard units), CSS px per unit. */
  readonly sx: number;
  readonly sy: number;
  readonly half: number;
  readonly ppu: number;
  /** Label sprite height (courtyard units). */
  readonly h: number;
  /** Where labels may go, and the landscape button box they must avoid. */
  readonly band: Box;
  readonly buttons: Box[];
}

export function solveView(proj: Proj, cols: number, rows: number, anchors: Anchor[], canvas: Canvas): View {
  const { w, h } = canvas;
  const aspect = w / h;
  const bands = bandsPx(canvas);
  const usable = (h - bands.top - bands.bottom) / h;
  const step = (ppu: number) => {
    const height = (textPx(canvas, ppu) * 1.5) / ppu;
    const box = frameBox(proj, cols, rows, anchors, height);
    const half = Math.max((box.sx1 - box.sx0 + 2 * MARGIN) / 2 / aspect, (box.sy1 - box.sy0 + 2 * MARGIN) / 2 / usable);
    return { h: height, box, half, ppu: h / (2 * half) };
  };
  const fit = reduce(range(6), ({ ppu }) => step(ppu), step(40));
  const { half, ppu, box } = fit;
  const sx = (box.sx0 + box.sx1) / 2;
  const sy = (box.sy0 + box.sy1) / 2 + (half * (bands.top - bands.bottom)) / h;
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
export function pickView(cols: number, rows: number, anchors: Anchor[], canvas: Canvas): View {
  const { w, h } = canvas;
  if (w / h >= PORTRAIT_ASPECT) return solveView("iso", cols, rows, anchors, canvas);
  const views = map([0, 1] as const, (t) => solveView(t, cols, rows, anchors, canvas));
  return minBy(views, "half") ?? views[0];
}
