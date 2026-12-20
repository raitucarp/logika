import type { IsometricStage } from "../engine";
import { ScreenBox, SQUARE_ROOT_OF_SIX, SQUARE_ROOT_OF_TWO } from "./frame-points";
const HUD_SHARE = 0.16;
const MARGIN = 0.2;

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

/** CSS px kept free for the HUD chips (top) and the overlay buttons (bottom): phones wrap the HUD to more rows than tablets. */
const portraitBands = (width: number) => ({ top: width < 500 ? 108 : 84, bottom: 52, side: 6 });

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

/** The view of a wide canvas: the box below the HUD band (at least 16% or 96 px), centred across. */
export function wideView(box: ScreenBox, width: number, height: number): View {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const hud = Math.max(HUD_SHARE, 96 / height);
  const halfWidth = (screenX1 - screenX0) / 2 + MARGIN;
  const halfHeight = (screenY1 - screenY0 + 2 * MARGIN) / (1 - hud) / 2;
  const half = Math.max(halfHeight, (halfWidth * height) / width);
  return { ppu: height / (2 * half), screenX: (screenX0 + screenX1) / 2, screenY: screenY0 - MARGIN + halfHeight };
}

interface SeenState {
  aspect: number;
  box: ScreenBox | null;
}

/**
 * Keeps the stage framed on the box; call `fit()` every frame (it only acts
 * when the aspect or the box changes). Portrait canvases show 2.5·half
 * units across (the stage widens them), wide ones 2·half units down.
 */
export function createFramer(stage: IsometricStage) {
  const { canvas, setView } = stage;
  const seen: SeenState = { aspect: 0, box: null };
  const fit = () => {
    const width = canvas.clientWidth;
    const height = Math.max(1, canvas.clientHeight);
    const aspect = width / height;
    const { box } = seen;
    if (!box || Math.abs(aspect - seen.aspect) < 0.01) return;
    seen.aspect = aspect;
    const view = aspect < 1.1 ? portraitView(box, width, height) : wideView(box, width, height);
    setView(groundAt(view.screenX, view.screenY), aspect < 1.1 ? width / view.ppu / 2.5 : height / view.ppu / 2);
  };
  const refit = (box: ScreenBox) => {
    Object.assign(seen, { box, aspect: 0 });
    fit();
  };
  return { fit, refit };
}
