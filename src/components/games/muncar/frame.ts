import { match } from "ts-pattern";
import type { IsometricStage } from "../engine";
import { groundAt } from "./geometry";
import { constant } from "lodash-es";

/**
 * Camera framing on the playable items only (the visible window of the
 * floor with its walkway, the far stalls, the shed and the plaques; the sea,
 * the boats and the hall beyond may be cropped), between the HUD band at the
 * top and the overlay buttons below. Boxes are in screen units.
 */

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

export const MARGIN = 0.18;

/** Canvases narrower than this (width / height) are tall. */
export const TALL_ASPECT = 1.1;

export const isTall = (width: number, height: number) => width / height < TALL_ASPECT;
export const isPhone = (width: number, height: number) => isTall(width, height) && width < 500;

/** Shares of the canvas taken by the HUD chips (top) and the overlay buttons (bottom). */
export const bandsOf = (width: number, height: number) => {
  const isNotTallWidth = () => !isTall(width, height);
  const whenNotTallWidth = () => Math.max(96, 0.16 * height);
  const top = match(width)
    .when(isNotTallWidth, whenNotTallWidth)
    .when(constant(width < 500), constant(110))
    .otherwise(constant(86));
  return { top: top / height, bottom: 54 / height };
};

/**
 * Half-height of the view and how far its centre sits above the box centre,
 * so the box fills the band between the HUD and the overlay buttons. The
 * stage widens portrait views (aspect < 1.1) by 1.25 / aspect itself.
 */
export function viewOf(box: ScreenBox, width: number, height: number) {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const aspect = width / height;
  const { top, bottom } = bandsOf(width, height);
  const halfWidth = (screenX1 - screenX0) / 2 + MARGIN;
  const real = Math.max(halfWidth / aspect, (screenY1 - screenY0 + 2 * MARGIN) / (1 - top - bottom) / 2);
  return { real, half: aspect < TALL_ASPECT ? (real * aspect) / 1.25 : real, lift: (top - bottom) * real };
}

/** CSS px per screen unit when `box` is framed on a w × h canvas. */
export const pixelsPerUnit = (box: ScreenBox, width: number, height: number) =>
  height / (2 * viewOf(box, width, height).real);

/** Points the stage at the box. */
export function frameBox(stage: IsometricStage, box: ScreenBox, width: number, height: number) {
  const { screenX0, screenX1, screenY0, screenY1 } = box;
  const view = viewOf(box, width, height);
  const ground = groundAt((screenX0 + screenX1) / 2, (screenY0 + screenY1) / 2 + view.lift);
  stage.setView({ x: ground.x, z: ground.z }, view.half);
}
