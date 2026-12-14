import type { IsoStage } from "../engine";

/**
 * Camera framing on the playable pieces only (the stations and their signs,
 * the walkway ends, the pots or the Ondofolo's house, the order board; the
 * lake, hills and palms may be cropped). Wide canvases keep the top 16% (at
 * least 96 px) free for the HUD chips; portrait canvases keep bands for the
 * HUD and the overlay buttons. Boxes are in screen units of the turned
 * site: sx = x, sy = SY·y − SZ·z.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
const HUD_SHARE = 0.16;
export const MARGIN = 0.18;
export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);

export interface ScreenBox {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
}

export interface View {
  /** CSS px per screen unit. */
  ppu: number;
  /** Screen point shown at the canvas centre. */
  sx: number;
  sy: number;
}

/** Screen offset of a site point. */
export const screenOf = (x: number, y: number, z: number) => ({ sx: x, sy: SY * y - SZ * z });

/** Site z that shows a point of height y at screen height sy. */
export const zFor = (y: number, sy: number) => (SY * y - sy) / SZ;

/** Ground point (y = 0, world frame) shown at a screen offset. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

export const TALL_ASPECT = 1.1;
export const isTall = (w: number, h: number) => w > 0 && h > 0 && w / h < TALL_ASPECT;

/** CSS px kept free for the HUD chips (top) and the overlay buttons (bottom) on portrait canvases. */
const portraitBands = (w: number) => ({ top: w < 500 ? 110 : 86, bottom: 54, side: 6 });

export function portraitView(box: ScreenBox, w: number, h: number): View {
  const b = portraitBands(w);
  const free = h - b.top - b.bottom;
  const ppu = Math.min((w - 2 * b.side) / (box.sx1 - box.sx0 + 2 * MARGIN), free / (box.sy1 - box.sy0 + 2 * MARGIN));
  return { ppu, sx: (box.sx0 + box.sx1) / 2, sy: (box.sy0 + box.sy1) / 2 + (b.top + free / 2 - h / 2) / ppu };
}

export function wideView(box: ScreenBox, w: number, h: number): View {
  const hud = Math.max(HUD_SHARE, 96 / h);
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - hud) / 2;
  const half = Math.max(halfH, (halfW * h) / w);
  return { ppu: h / (2 * half), sx: (box.sx0 + box.sx1) / 2, sy: box.sy0 - MARGIN + halfH + (half - halfH) * hud };
}

export const viewFor = (box: ScreenBox, w: number, h: number) => (isTall(w, h) ? portraitView(box, w, h) : wideView(box, w, h));

/** Points the stage at a view; portrait canvases show 2.5·half units across (the stage widens them). */
export function applyView(stage: IsoStage, v: View, w: number, h: number) {
  stage.setView(groundAt(v.sx, v.sy), isTall(w, h) ? w / v.ppu / 2.5 : h / v.ppu / 2);
}

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the canvas size changes). */
export function createFramer(stage: IsoStage, box: ScreenBox) {
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const [w, h] = [Math.max(1, stage.canvas.clientWidth), Math.max(1, stage.canvas.clientHeight)];
    if (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1) return;
    Object.assign(seen, { w, h });
    applyView(stage, viewFor(box, w, h), w, h);
  };
  return { fit };
}
