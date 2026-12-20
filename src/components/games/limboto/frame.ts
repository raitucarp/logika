import type { IsometricStage } from "../engine";

/**
 * Camera framing on the playable pieces only (the gauge posts with their
 * marks and tags, the basin names and the plaques; the lake and the stilt
 * houses may be cropped), with the top 16% (at least 96 px) left free for
 * the HUD chips on wide canvases; portrait canvases keep bands for the HUD
 * and the overlay buttons. Boxes are in screen units of the turned site:
 * sx = x, sy = SY·y − SZ·z (see `plan.ts`).
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);
const HUD_SHARE = 0.16;
export const MARGIN = 0.18;

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

/** Ground point (y = 0, world frame) shown at a screen offset. */
const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

/** CSS px kept free for the HUD chips (top) and the overlay buttons (bottom) on portrait canvases. */
const portraitBands = (width: number) => ({ top: width < 500 ? 110 : 86, bottom: 54, side: 6 });

export interface View {
  /** CSS px per screen unit. */
  readonly ppu: number;
  /** Screen point shown at the canvas centre. */
  readonly screenX: number;
  readonly screenY: number;
}

/** The view that puts `box` in the free band of a portrait canvas. */
export function portraitView(box: ScreenBox, width: number, height: number): View {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const bands = portraitBands(width);
  const free = height - bands.top - bands.bottom;
  const ppu = Math.min(
    (width - 2 * bands.side) / (screenX1 - screenX0 + 2 * MARGIN),
    free / (screenY1 - screenY0 + 2 * MARGIN)
  );
  return {
    ppu,
    screenX: (screenX0 + screenX1) / 2,
    screenY: (screenY0 + screenY1) / 2 + (bands.top + free / 2 - height / 2) / ppu,
  };
}

/** The view of a wide canvas: the box below the HUD band, centred across. */
export function wideView(box: ScreenBox, width: number, height: number): View {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const hud = Math.max(HUD_SHARE, 96 / height);
  const halfWidth = (screenX1 - screenX0) / 2 + MARGIN;
  const halfHeight = (screenY1 - screenY0 + 2 * MARGIN) / (1 - hud) / 2;
  const half = Math.max(halfHeight, (halfWidth * height) / width);
  return {
    ppu: height / (2 * half),
    screenX: (screenX0 + screenX1) / 2,
    screenY: screenY0 - MARGIN + halfHeight + (half - halfHeight) * hud,
  };
}

export const isTall = (width: number, height: number) => width > 0 && height > 0 && width / height < 1.1;

/** Width over height of the area a box may fill (below the HUD band, or between the portrait bands). */
export function freeAspect(width: number, height: number) {
  const bands = portraitBands(width);
  return isTall(width, height)
    ? (width - 2 * bands.side) / Math.max(1, height - bands.top - bands.bottom)
    : width / (height * (1 - Math.max(HUD_SHARE, 96 / height)));
}

export const viewFor = (box: ScreenBox, width: number, height: number) =>
  isTall(width, height) ? portraitView(box, width, height) : wideView(box, width, height);

/** Points the stage at a view; portrait canvases show 2.5·half units across (the stage widens them). */
export function applyView(stage: IsometricStage, view: View, width: number, height: number) {
  const { screenX, screenY, ppu } = view;
  stage.setView(groundAt(screenX, screenY), isTall(width, height) ? width / ppu / 2.5 : height / ppu / 2);
}
