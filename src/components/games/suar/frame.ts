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
export function viewOf(box: ScreenBox, w: number, h: number) {
  const aspect = w / h;
  const { top, bottom } = bandsOf(w, h);
  const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
  const real = Math.max(halfW / aspect, (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - top - bottom) / 2);
  return { real, half: aspect < 1.1 ? (real * aspect) / 1.25 : real, lift: (top - bottom) * real };
}

/** CSS px per screen unit when `box` is framed on a w × h canvas. */
export const pxPerUnit = (box: ScreenBox, w: number, h: number) => h / (2 * viewOf(box, w, h).real);

/** Keeps the stage framed on the box; call `fit()` every frame (it only acts when the canvas size changes). */
export function createFramer(stage: IsoStage, box: ScreenBox) {
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const [w, h] = [Math.max(1, stage.canvas.clientWidth), Math.max(1, stage.canvas.clientHeight)];
    if (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1) return;
    Object.assign(seen, { w, h });
    const v = viewOf(box, w, h);
    const ground = groundAt((box.sx0 + box.sx1) / 2, (box.sy0 + box.sy1) / 2 + v.lift);
    stage.setView({ x: ground.x, z: ground.z }, v.half);
  };
  return { fit };
}
