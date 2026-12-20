import { clamp, map, max, min, minBy, range, reduce } from "lodash-es";
import { BAG_STEP, LOOK, bagTop, project, type Anchor, type Projection } from "./framing";
import { BUTTONS_PIXELS, EDGE_PIXELS, ENGINE_WIDEN, MARGIN } from "./view-fit-helpers";
import type { RefineViewInput, Turn } from "./view-fit-types";

/**
 * Camera framing for any canvas, pure math: the playable floor (outer walls
 * cropped), every label and the pilgrim's bag fit between the HUD band at the
 * top and the buttons at the bottom; text is sized in CSS px from the real
 * canvas, so it stays readable on phones and does not balloon on desktops.
 */

export interface Canvas {
  readonly width: number;
  readonly height: number;
}

export interface Box {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

/** Canvases narrower than this (width / height) get a turned courtyard. */
export const PORTRAIT_ASPECT = 1.1;

/** HUD band (top) and button band (bottom) in CSS px; landscape buttons are a corner box instead. */
export const bandsPixels = ({ width, height }: Canvas) =>
  width / height < PORTRAIT_ASPECT ? { top: width < 500 ? 108 : 84, bottom: 52 } : { top: 96, bottom: 0 };

/** Glyph size (CSS px) of in-world text: grows with the view, at least 12, capped by the canvas height. */
export const textPixels = ({ height }: Canvas, ppu: number) => clamp(ppu * 0.32, 12, clamp(0.026 * height, 12, 18));

/** Bag scale that keeps its relics apart once their number tags are `h` tall. */
export const bagGrow = (height: number) => Math.max(1, (height * 1.35) / BAG_STEP);

function frameBox(projection: Projection, columns: number, rows: number, anchors: Anchor[], height: number): Box {
  const createCorner = ([x, z]: number[]) => project(projection, x, 0, z);
  const corners = map(
    [
      [0.5, 0.5],
      [columns - 1.5, 0.5],
      [0.5, rows - 1.5],
      [columns - 1.5, rows - 1.5],
    ],
    createCorner
  );
  const createTop = ({ x, kind, z }: Anchor) => project(projection, x, LOOK[kind].y, z).screenY + height / 2;
  const tops = map(anchors, createTop);
  const createBag = ({ x, z }: Anchor) => project(projection, x, bagTop(bagGrow(height)), z).screenY;
  const bags = map(anchors, createBag);
  return {
    screenX0: min(map(corners, "screenX")) ?? 0,
    screenX1: max(map(corners, "screenX")) ?? 1,
    screenY0: min(map(corners, "screenY")) ?? 0,
    screenY1: max([...map(corners, "screenY"), ...tops, ...bags]) ?? 1,
  };
}

export interface View {
  readonly projection: Projection;
  /** Ground point under the screen centre and the half height to hand the stage. */
  readonly center: { readonly x: number; readonly z: number };
  readonly halfHeight: number;
  /** Screen centre and visible half height (courtyard units), CSS px per unit. */
  readonly screenX: number;
  readonly screenY: number;
  readonly half: number;
  readonly ppu: number;
  /** Label sprite height (courtyard units). */
  readonly labelHeight: number;
  /** Where labels may go, and the landscape button box they must avoid. */
  readonly band: Box;
  readonly buttons: Box[];
}

export function solveView(
  projection: Projection,
  columns: number,
  rows: number,
  anchors: Anchor[],
  canvas: Canvas
): View {
  const { width, height: otherHeight } = canvas;
  const aspect = width / otherHeight;
  const bands = bandsPixels(canvas);
  const usable = (otherHeight - bands.top - bands.bottom) / otherHeight;
  const step = (ppu: number) => {
    const height = (textPixels(canvas, ppu) * 1.5) / ppu;
    const box = frameBox(projection, columns, rows, anchors, height);
    const half = Math.max(
      (box.screenX1 - box.screenX0 + 2 * MARGIN) / 2 / aspect,
      (box.screenY1 - box.screenY0 + 2 * MARGIN) / 2 / usable
    );
    return { height, box, half, ppu: otherHeight / (2 * half) };
  };
  const refineView = ({ ppu }: RefineViewInput) => step(ppu);
  const fit = reduce(range(6), refineView, step(40));
  const { half, ppu, box } = fit;
  const screenX = (box.screenX0 + box.screenX1) / 2;
  const screenY = (box.screenY0 + box.screenY1) / 2 + (half * (bands.top - bands.bottom)) / otherHeight;
  const right = screenX + half * aspect;
  const bottom = screenY - half;
  return {
    projection,
    center: {
      x: (Math.SQRT2 * screenX - Math.sqrt(6) * screenY) / 2,
      z: (-Math.SQRT2 * screenX - Math.sqrt(6) * screenY) / 2,
    },
    halfHeight: aspect < PORTRAIT_ASPECT ? (half * aspect) / ENGINE_WIDEN : half,
    screenX,
    screenY,
    half,
    ppu,
    labelHeight: fit.height,
    band: {
      screenX0: screenX - half * aspect + EDGE_PIXELS / ppu,
      screenX1: right - EDGE_PIXELS / ppu,
      screenY0: bottom + bands.bottom / ppu,
      screenY1: screenY + half - bands.top / ppu,
    },
    buttons: bands.bottom
      ? []
      : [
          {
            screenX0: right - BUTTONS_PIXELS.width / ppu,
            screenX1: right,
            screenY0: bottom,
            screenY1: bottom + BUTTONS_PIXELS.height / ppu,
          },
        ],
  };
}

/** Projection for a canvas: the diamond when wide, else the turn that shows the courtyard largest. */
export function pickView(columns: number, rows: number, anchors: Anchor[], canvas: Canvas): View {
  const { width, height } = canvas;
  if (width / height >= PORTRAIT_ASPECT) return solveView("iso", columns, rows, anchors, canvas);
  const createView = (turn: Turn) => solveView(turn, columns, rows, anchors, canvas);
  const views = map([0, 1] as const, createView);
  return minBy(views, "half") ?? views[0];
}
