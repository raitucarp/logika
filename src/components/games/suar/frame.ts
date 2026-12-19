import type { IsoStage } from "../engine";
import { bandsOf, type ScreenBox } from "./layout";

/**
 * Camera framing on the playable items only (the channels with their
 * boats and tags, the notes board and the watch desk; the island, the
 * lighthouse and the open sea may be cropped), between the HUD band at
 * the top and the overlay buttons below.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
const MARGIN = 0.18;

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/**
 * Half-height of the view and how far its centre sits above the box centre,
 * so the box fills the band between the HUD and the overlay buttons. The
 * stage widens portrait views (aspect < 1.1) by 1.25 / aspect itself.
 */
export function viewOf(box: ScreenBox, width: number, height: number) {
  const { sx1, sx0, sy1, sy0 } = box;
  const aspect = width / height;
  const { top, bottom } = bandsOf(width, height);
  const halfW = (sx1 - sx0) / 2 + MARGIN;
  const real = Math.max(halfW / aspect, (sy1 - sy0 + 2 * MARGIN) / (1 - top - bottom) / 2);
  return { real, half: aspect < 1.1 ? (real * aspect) / 1.25 : real, lift: (top - bottom) * real };
}

/** CSS px per screen unit when `box` is framed on a w × h canvas. */
export const pxPerUnit = (box: ScreenBox, width: number, height: number) => height / (2 * viewOf(box, width, height).real);

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the canvas size changes). */
export function createFramer(stage: IsoStage, box: ScreenBox) {
  const { sx0, sx1, sy0, sy1 } = box;
  const { canvas, setView } = stage;
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const [w, h] = [Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight)];
    if (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1) return;
    Object.assign(seen, { w, h });
    const view = viewOf(box, w, h);
    const ground = groundAt((sx0 + sx1) / 2, (sy0 + sy1) / 2 + view.lift);
    setView({ x: ground.x, z: ground.z }, view.half);
  };
  return { fit };
}
