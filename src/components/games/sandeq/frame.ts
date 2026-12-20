import type { IsometricStage } from "../engine";

/**
 * Camera framing on the playable pieces (the whole boat with its mast and
 * outriggers, the cargo, the law board, the witness slots, Indah's slate and
 * the plaques; the beach around them may be cropped), with bands kept free
 * for the HUD (the objective card and the chips, top) and the overlay
 * buttons (bottom). Boxes are in screen units of the turned site:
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

/** Ground point (y = 0, world frame) shown at a screen offset of the site turned by 45°. */
const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

export const isTall = (width: number, height: number) => width > 0 && height > 0 && width / height < 1.1;

/** CSS px kept free for the HUD (top), the overlay buttons (bottom) and the sides. */
const bands = (width: number, height: number) =>
  isTall(width, height)
    ? { top: width < 500 ? 118 : 90, bottom: 54, side: 6 }
    : { top: Math.max(HUD_SHARE * height, 130), bottom: 54, side: 6 };

export interface View {
  /** CSS px per screen unit. */
  readonly ppu: number;
  /** Screen point shown at the canvas centre. */
  readonly screenX: number;
  readonly screenY: number;
}

/** The largest view that shows the box (with margin) between the bands, centred in the free area. */
export function viewFor(box: ScreenBox, width: number, height: number): View {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const reservedBands = bands(width, height);
  const free = height - reservedBands.top - reservedBands.bottom;
  const ppu = Math.min(
    (width - 2 * reservedBands.side) / (screenX1 - screenX0 + 2 * MARGIN),
    free / (screenY1 - screenY0 + 2 * MARGIN)
  );
  return {
    ppu,
    screenX: (screenX0 + screenX1) / 2,
    screenY: (screenY0 + screenY1) / 2 + (reservedBands.top + free / 2 - height / 2) / ppu,
  };
}

/** Points the stage at a view; portrait canvases show 2.5·half units across (the stage widens them). */
export function applyView(stage: IsometricStage, view: View, width: number, height: number) {
  const { screenX, screenY, ppu } = view;
  stage.setView(groundAt(screenX, screenY), isTall(width, height) ? width / ppu / 2.5 : height / ppu / 2);
}
