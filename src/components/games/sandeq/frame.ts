import type { IsoStage } from "../engine";

/**
 * Camera framing on the playable pieces (the whole boat with its mast and
 * outriggers, the cargo, the law board, the witness slots, Indah's slate and
 * the plaques; the beach around them may be cropped), with bands kept free
 * for the HUD (the objective card and the chips, top) and the overlay
 * buttons (bottom). Boxes are in screen units of the turned site:
 * sx = x, sy = SY·y − SZ·z (see `plan.ts`).
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
const HUD_SHARE = 0.16;
export const MARGIN = 0.18;

export interface ScreenBox {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
}

/** Ground point (y = 0, world frame) shown at a screen offset of the site turned by 45°. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

export const isTall = (width: number, height: number) => width > 0 && height > 0 && width / height < 1.1;

/** CSS px kept free for the HUD (top), the overlay buttons (bottom) and the sides. */
const bands = (width: number, height: number) =>
  isTall(width, height) ? { top: width < 500 ? 118 : 90, bottom: 54, side: 6 } : { top: Math.max(HUD_SHARE * height, 130), bottom: 54, side: 6 };

export interface View {
  /** CSS px per screen unit. */
  readonly ppu: number;
  /** Screen point shown at the canvas centre. */
  readonly sx: number;
  readonly sy: number;
}

/** The largest view that shows the box (with margin) between the bands, centred in the free area. */
export function viewFor(box: ScreenBox, width: number, height: number): View {
  const { sx1, sx0, sy1, sy0 } = box;
  const b = bands(width, height);
  const free = height - b.top - b.bottom;
  const ppu = Math.min((width - 2 * b.side) / (sx1 - sx0 + 2 * MARGIN), free / (sy1 - sy0 + 2 * MARGIN));
  return { ppu, sx: (sx0 + sx1) / 2, sy: (sy0 + sy1) / 2 + (b.top + free / 2 - height / 2) / ppu };
}

/** Points the stage at a view; portrait canvases show 2.5·half units across (the stage widens them). */
export function applyView(stage: IsoStage, view: View, width: number, height: number) {
  const { sx, sy, ppu } = view;
  stage.setView(groundAt(sx, sy), isTall(width, height) ? width / ppu / 2.5 : height / ppu / 2);
}
