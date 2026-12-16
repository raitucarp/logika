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
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

/** Ground point (y = 0, world frame) shown at a screen offset of the site turned by 45°. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

export const isTall = (w: number, h: number) => w > 0 && h > 0 && w / h < 1.1;

/** CSS px kept free for the HUD (top), the overlay buttons (bottom) and the sides. */
const bands = (w: number, h: number) =>
  isTall(w, h) ? { top: w < 500 ? 118 : 90, bottom: 54, side: 6 } : { top: Math.max(HUD_SHARE * h, 130), bottom: 54, side: 6 };

export interface View {
  /** CSS px per screen unit. */
  ppu: number;
  /** Screen point shown at the canvas centre. */
  sx: number;
  sy: number;
}

/** The largest view that shows the box (with margin) between the bands, centred in the free area. */
export function viewFor(box: ScreenBox, w: number, h: number): View {
  const b = bands(w, h);
  const free = h - b.top - b.bottom;
  const ppu = Math.min((w - 2 * b.side) / (box.sx1 - box.sx0 + 2 * MARGIN), free / (box.sy1 - box.sy0 + 2 * MARGIN));
  return { ppu, sx: (box.sx0 + box.sx1) / 2, sy: (box.sy0 + box.sy1) / 2 + (b.top + free / 2 - h / 2) / ppu };
}

/** Points the stage at a view; portrait canvases show 2.5·half units across (the stage widens them). */
export function applyView(stage: IsoStage, v: View, w: number, h: number) {
  stage.setView(groundAt(v.sx, v.sy), isTall(w, h) ? w / v.ppu / 2.5 : h / v.ppu / 2);
}
