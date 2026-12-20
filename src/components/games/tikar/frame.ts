import type { IsometricStage } from "../engine";
import { bandsOf, MARGIN } from "./forms";
import { fromScreen } from "./layout";
import type { Box } from "./shapes-types";

/**
 * Camera framing on the plan's box (loom, plates, names, board and rack),
 * with the bands of the canvas left free: HUD chips on top, the round buttons
 * at the bottom. Wide canvases fit the height, portrait canvases (the stage
 * widens the view there) fit the width.
 */

/** Keeps the stage framed on `box`; call `fit()` every frame (it only acts when the canvas size changes). */
export function createFramer(stage: IsometricStage, box: Box) {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const { canvas, setView } = stage;
  const seen = { width: 0, height: 0 };
  const fit = () => {
    const [cellWidth, cellHeight] = [canvas.clientWidth, Math.max(1, canvas.clientHeight)];
    if (Math.abs(cellWidth - seen.width) < 1 && Math.abs(cellHeight - seen.height) < 1) return;
    Object.assign(seen, { width: cellWidth, height: cellHeight });
    const aspect = cellWidth / cellHeight;
    const { hud, foot } = bandsOf(cellWidth, cellHeight);
    const halfWidth = (screenX1 - screenX0) / 2 + MARGIN;
    const halfHeight = (screenY1 - screenY0 + 2 * MARGIN) / (1 - hud - foot) / 2;
    const isPortrait = aspect < 1.1;
    const half = isPortrait
      ? Math.max(halfWidth / 1.25, (halfHeight * aspect) / 1.25)
      : Math.max(halfHeight, halfWidth / aspect);
    // Visible half-height, then centre the content in the part of the view between the bands.
    const visible = isPortrait ? (half * 1.25) / aspect : half;
    const ground = fromScreen((screenX0 + screenX1) / 2, (screenY0 + screenY1) / 2 + visible * (hud - foot), 0);
    setView({ x: ground.x, z: ground.z }, half);
  };
  return { fit };
}
