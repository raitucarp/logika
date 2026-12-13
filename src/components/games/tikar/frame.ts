import type { IsoStage } from "../engine";
import { bandsOf, MARGIN } from "./forms";
import { fromScreen } from "./layout";
import type { Box } from "./shapes";

/**
 * Camera framing on the plan's box (loom, plates, names, board and rack),
 * with the bands of the canvas left free: HUD chips on top, the round buttons
 * at the bottom. Wide canvases fit the height, portrait canvases (the stage
 * widens the view there) fit the width.
 */

/** Keeps the stage framed on `box`; call `fit()` every frame (it only acts when the canvas size changes). */
export function createFramer(stage: IsoStage, box: Box) {
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const [cw, ch] = [stage.canvas.clientWidth, Math.max(1, stage.canvas.clientHeight)];
    if (Math.abs(cw - seen.w) < 1 && Math.abs(ch - seen.h) < 1) return;
    Object.assign(seen, { w: cw, h: ch });
    const aspect = cw / ch;
    const { hud, foot } = bandsOf(cw, ch);
    const halfW = (box.sx1 - box.sx0) / 2 + MARGIN;
    const halfH = (box.sy1 - box.sy0 + 2 * MARGIN) / (1 - hud - foot) / 2;
    const portrait = aspect < 1.1;
    const half = portrait ? Math.max(halfW / 1.25, (halfH * aspect) / 1.25) : Math.max(halfH, halfW / aspect);
    // Visible half-height, then centre the content in the part of the view between the bands.
    const visible = portrait ? (half * 1.25) / aspect : half;
    const ground = fromScreen((box.sx0 + box.sx1) / 2, (box.sy0 + box.sy1) / 2 + visible * (hud - foot), 0);
    stage.setView({ x: ground.x, z: ground.z }, half);
  };
  return { fit };
}
