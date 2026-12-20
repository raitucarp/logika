import type { IsometricStage } from "../engine";
import { bandsOf, type ScreenBox } from "./layout";

/**
 * Camera framing on the playable items only (the channels with their
 * boats and tags, the notes board and the watch desk; the island, the
 * lighthouse and the open sea may be cropped), between the HUD band at
 * the top and the overlay buttons below.
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);
const MARGIN = 0.18;

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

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
  return { real, half: aspect < 1.1 ? (real * aspect) / 1.25 : real, lift: (top - bottom) * real };
}

/** CSS px per screen unit when `box` is framed on a w × h canvas. */
export const pixelsPerUnit = (box: ScreenBox, width: number, height: number) =>
  height / (2 * viewOf(box, width, height).real);

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the canvas size changes). */
export function createFramer(stage: IsometricStage, box: ScreenBox) {
  const { screenX0, screenX1, screenY0, screenY1 } = box;
  const { canvas, setView } = stage;
  const seen = { width: 0, height: 0 };
  const fit = () => {
    const [width, height] = [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)];
    if (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1) return;
    Object.assign(seen, { width, height });
    const view = viewOf(box, width, height);
    const ground = groundAt((screenX0 + screenX1) / 2, (screenY0 + screenY1) / 2 + view.lift);
    setView({ x: ground.x, z: ground.z }, view.half);
  };
  return { fit };
}
