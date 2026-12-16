import type { IsoStage } from "../engine";

/**
 * Camera framing on the playable pieces only (the gauge posts with their
 * marks and tags, the basin names and the plaques; the lake and the stilt
 * houses may be cropped), with the top 16% (at least 96 px) left free for
 * the HUD chips on wide canvases; portrait canvases keep bands for the HUD
 * and the overlay buttons. Boxes are in screen units of the turned site:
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

/** Ground point (y = 0, world frame) shown at a screen offset. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/** CSS px kept free for the HUD chips (top) and the overlay buttons (bottom) on portrait canvases. */
const portraitBands = (w: number) => ({ top: w < 500 ? 110 : 86, bottom: 54, side: 6 });

export interface View {
  /** CSS px per screen unit. */
  ppu: number;
  /** Screen point shown at the canvas centre. */
  sx: number;
  sy: number;
}

/** The view that puts `box` in the free band of a portrait canvas. */
export function portraitView(box: ScreenBox, w: number, h: number): View {
  const b = portraitBands(w);
  const free = h - b.top - b.bottom;
  const ppu = Math.min((w - 2 * b.side) / (box.sx1 - box.sx0 + 2 * MARGIN), free / (box.sy1 - box.sy0 + 2 * MARGIN));
  return { ppu, sx: (box.sx0 + box.sx1) / 2, sy: (box.sy0 + box.sy1) / 2 + (b.top + free / 2 - h / 2) / ppu };
}

/** The view of a wide canvas: the box below the HUD band, centred across. */
export function wideView(box: ScreenBox, w: number, h: number): View {
  const hud = Math.max(HUD_SHARE, 96 / h);
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - hud) / 2;
  const half = Math.max(halfH, (halfW * h) / w);
  return { ppu: h / (2 * half), sx: (box.sx0 + box.sx1) / 2, sy: box.sy0 - MARGIN + halfH + (half - halfH) * hud };
}

export const isTall = (w: number, h: number) => w > 0 && h > 0 && w / h < 1.1;

/** Width over height of the area a box may fill (below the HUD band, or between the portrait bands). */
export function freeAspect(w: number, h: number) {
  const b = portraitBands(w);
  return isTall(w, h) ? (w - 2 * b.side) / Math.max(1, h - b.top - b.bottom) : w / (h * (1 - Math.max(HUD_SHARE, 96 / h)));
}

export const viewFor = (box: ScreenBox, w: number, h: number) => (isTall(w, h) ? portraitView(box, w, h) : wideView(box, w, h));

/** Points the stage at a view; portrait canvases show 2.5·half units across (the stage widens them). */
export function applyView(stage: IsoStage, v: View, w: number, h: number) {
  stage.setView(groundAt(v.sx, v.sy), isTall(w, h) ? w / v.ppu / 2.5 : h / v.ppu / 2);
}
