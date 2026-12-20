import type { IsometricStage } from "../engine";

/**
 * Camera framing on the playable pieces only (the stations and their signs,
 * the walkway ends, the pots or the Ondofolo's house, the order board; the
 * lake, hills and palms may be cropped). Wide canvases keep the top 16% (at
 * least 96 px) free for the HUD chips; portrait canvases keep bands for the
 * HUD and the overlay buttons. Boxes are in screen units of the turned
 * site: sx = x, sy = SY·y − SZ·z.
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);
const HUD_SHARE = 0.16;
export const MARGIN = 0.18;
export const screenY = Math.sqrt(2 / 3);
export const size = 1 / Math.sqrt(3);

export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

export interface View {
  /** CSS px per screen unit. */
  readonly ppu: number;
  /** Screen point shown at the canvas centre. */
  readonly screenX: number;
  readonly screenY: number;
}

/** Screen offset of a site point. */
export const screenOf = (x: number, y: number, z: number) => ({ sx: x, screenY: screenY * y - size * z });

/** Site z that shows a point of height y at screen height sy. */
export const zFor = (y: number, otherScreenY: number) => (screenY * y - otherScreenY) / size;

/** Ground point (y = 0, world frame) shown at a screen offset. */
const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

export const TALL_ASPECT = 1.1;
export const isTall = (width: number, height: number) => width > 0 && height > 0 && width / height < TALL_ASPECT;

/** CSS px kept free for the HUD chips (top) and the overlay buttons (bottom) on portrait canvases. */
const portraitBands = (width: number) => ({ top: width < 500 ? 110 : 86, bottom: 54, side: 6 });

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

export const viewFor = (box: ScreenBox, width: number, height: number) =>
  isTall(width, height) ? portraitView(box, width, height) : wideView(box, width, height);

/** Points the stage at a view; portrait canvases show 2.5·half units across (the stage widens them). */
export function applyView(stage: IsometricStage, view: View, width: number, height: number) {
  const { screenX, screenY, ppu } = view;
  stage.setView(groundAt(screenX, screenY), isTall(width, height) ? width / ppu / 2.5 : height / ppu / 2);
}

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the canvas size changes). */
export function createFramer(stage: IsometricStage, box: ScreenBox) {
  const { canvas } = stage;
  const seen = { width: 0, height: 0 };
  const fit = () => {
    const [width, height] = [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)];
    if (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1) return;
    Object.assign(seen, { width, height });
    applyView(stage, viewFor(box, width, height), width, height);
  };
  return { fit };
}
