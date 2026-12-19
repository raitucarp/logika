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
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
}

export interface View {
  /** CSS px per screen unit. */
  readonly ppu: number;
  /** Screen point shown at the canvas centre. */
  readonly sx: number;
  readonly sy: number;
}

/** Screen offset of a site point. */
export const screenOf = (x: number, y: number, z: number) => ({ sx: x, sy: SY * y - SZ * z });

/** Site z that shows a point of height y at screen height sy. */
export const zFor = (y: number, sy: number) => (SY * y - sy) / SZ;

/** Ground point (y = 0, world frame) shown at a screen offset. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

export const TALL_ASPECT = 1.1;
export const isTall = (width: number, height: number) => width > 0 && height > 0 && width / height < TALL_ASPECT;

/** CSS px kept free for the HUD chips (top) and the overlay buttons (bottom) on portrait canvases. */
const portraitBands = (width: number) => ({ top: width < 500 ? 110 : 86, bottom: 54, side: 6 });

export function portraitView(box: ScreenBox, width: number, height: number): View {
  const { sx1, sx0, sy1, sy0 } = box;
  const b = portraitBands(width);
  const free = height - b.top - b.bottom;
  const ppu = Math.min((width - 2 * b.side) / (sx1 - sx0 + 2 * MARGIN), free / (sy1 - sy0 + 2 * MARGIN));
  return { ppu, sx: (sx0 + sx1) / 2, sy: (sy0 + sy1) / 2 + (b.top + free / 2 - height / 2) / ppu };
}

export function wideView(box: ScreenBox, width: number, height: number): View {
  const { sx1, sx0, sy1, sy0 } = box;
  const hud = Math.max(HUD_SHARE, 96 / height);
  const halfW = (sx1 - sx0) / 2 + MARGIN;
  const halfH = (sy1 - sy0 + 2 * MARGIN) / (1 - hud) / 2;
  const half = Math.max(halfH, (halfW * height) / width);
  return { ppu: height / (2 * half), sx: (sx0 + sx1) / 2, sy: sy0 - MARGIN + halfH + (half - halfH) * hud };
}

export const viewFor = (box: ScreenBox, width: number, height: number) => (isTall(width, height) ? portraitView(box, width, height) : wideView(box, width, height));

/** Points the stage at a view; portrait canvases show 2.5·half units across (the stage widens them). */
export function applyView(stage: IsoStage, view: View, width: number, height: number) {
  const { sx, sy, ppu } = view;
  stage.setView(groundAt(sx, sy), isTall(width, height) ? width / ppu / 2.5 : height / ppu / 2);
}

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the canvas size changes). */
export function createFramer(stage: IsoStage, box: ScreenBox) {
  const { canvas } = stage;
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const [w, h] = [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)];
    if (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1) return;
    Object.assign(seen, { w, h });
    applyView(stage, viewFor(box, w, h), w, h);
  };
  return { fit };
}
