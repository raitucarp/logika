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
  const { sx1, sx0, sy1, sy0 } = box;
  const { canvas, setView } = stage;
  const seen = { w: 0, h: 0 };
  const fit = () => {
    const [cw, ch] = [canvas.clientWidth, Math.max(1, canvas.clientHeight)];
    if (Math.abs(cw - seen.w) < 1 && Math.abs(ch - seen.h) < 1) return;
    Object.assign(seen, { w: cw, h: ch });
    const aspect = cw / ch;
    const { hud, foot } = bandsOf(cw, ch);
    const halfW = (sx1 - sx0) / 2 + MARGIN;
    const halfH = (sy1 - sy0 + 2 * MARGIN) / (1 - hud - foot) / 2;
    const isPortrait = aspect < 1.1;
    const half = isPortrait ? Math.max(halfW / 1.25, (halfH * aspect) / 1.25) : Math.max(halfH, halfW / aspect);
    // Visible half-height, then centre the content in the part of the view between the bands.
    const visible = isPortrait ? (half * 1.25) / aspect : half;
    const ground = fromScreen((sx0 + sx1) / 2, (sy0 + sy1) / 2 + visible * (hud - foot), 0);
    setView({ x: ground.x, z: ground.z }, half);
  };
  return { fit };
}
