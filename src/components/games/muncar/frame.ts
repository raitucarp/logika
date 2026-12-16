import type { IsoStage } from "../engine";
import { groundAt } from "./geo";

/**
 * Camera framing on the playable items only (the visible window of the
 * floor with its walkway, the far stalls, the shed and the plaques; the sea,
 * the boats and the hall beyond may be cropped), between the HUD band at the
 * top and the overlay buttons below. Boxes are in screen units.
 */

export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

export const MARGIN = 0.18;

/** Canvases narrower than this (width / height) are tall. */
export const TALL_ASPECT = 1.1;

export const isTall = (w: number, h: number) => w / h < TALL_ASPECT;
export const isPhone = (w: number, h: number) => isTall(w, h) && w < 500;

/** Shares of the canvas taken by the HUD chips (top) and the overlay buttons (bottom). */
export const bandsOf = (w: number, h: number) => {
  const top = !isTall(w, h) ? Math.max(96, 0.16 * h) : w < 500 ? 110 : 86;
  return { top: top / h, bottom: 54 / h };
};

/**
 * Half-height of the view and how far its centre sits above the box centre,
 * so the box fills the band between the HUD and the overlay buttons. The
 * stage widens portrait views (aspect < 1.1) by 1.25 / aspect itself.
 */
export function viewOf(box: ScreenBox, w: number, h: number) {
  const aspect = w / h;
  const { top, bottom } = bandsOf(w, h);
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const real = Math.max(halfW / aspect, (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - top - bottom) / 2);
  return { real, half: aspect < TALL_ASPECT ? (real * aspect) / 1.25 : real, lift: (top - bottom) * real };
}

/** CSS px per screen unit when `box` is framed on a w × h canvas. */
export const pxPerUnit = (box: ScreenBox, w: number, h: number) => h / (2 * viewOf(box, w, h).real);

/** Points the stage at the box. */
export function frameBox(stage: IsoStage, box: ScreenBox, w: number, h: number) {
  const v = viewOf(box, w, h);
  const ground = groundAt((box.sx0 + box.sx1) / 2, (box.sy0 + box.sy1) / 2 + v.lift);
  stage.setView({ x: ground.x, z: ground.z }, v.half);
}
