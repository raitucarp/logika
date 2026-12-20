import * as THREE from "three";
import { CELL_HEIGHT, CELL_WIDTH, PLINTH } from "./pairing-cabinet-props";
import { TAG_FONT } from "./pairing-cabinet-tag";

/** The cabinet with its row and column numbers fills 70% of the stage, leaving a 0.15 margin on each side. */
const FILL = 0.7;
/** Gap between the cabinet and its row / column numbers (scene units). */
export const LABEL_GAP = 0.06;
/** Text size of the slips and numbers: 15 CSS px on wide stages, 12.5 px on phone-sized ones. */
const FONT_WIDE = 15;
const FONT_NARROW = 12.5;
const NARROW_PIXELS = 640;
/** How far the camera looks down on the cabinet (rise per unit of distance). */
const TILT = 0.14;
/** Width / height of the row-number tags. */
const ROW_TAG_ASPECT = 1.5;

/** Outer half-width and top of the cabinet carcass for a size × size cabinet. */
export const cabinetBox = (size: number) => ({
  half: (size * CELL_WIDTH + 0.22) / 2,
  top: PLINTH + size * CELL_HEIGHT + 0.06,
});

/** Camera distance that fits the cabinet plus room for tags of height `labelH`, and the tag height that distance asks for. */
function fit(camera: THREE.PerspectiveCamera, size: number, stageHeightPixels: number, labelHeight: number) {
  const box = cabinetBox(size);
  const width = 2 * (box.half + LABEL_GAP + labelHeight * ROW_TAG_ASPECT);
  const height = box.top + LABEL_GAP + labelHeight;
  const span = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const distance = Math.max(height / (FILL * span), width / (FILL * span * camera.aspect));
  const pixelsPerUnit = stageHeightPixels / (distance * span);
  const font = stageHeightPixels * camera.aspect < NARROW_PIXELS ? FONT_NARROW : FONT_WIDE;
  return { distance, centerY: height / 2, labelHeight: font / (TAG_FONT * pixelsPerUnit) };
}

/**
 * Places the camera so the cabinet and its numbers fill 70% of whichever side of the stage binds, and
 * returns the height (scene units) a tag must have so its text shows at the target CSS size. A first guess
 * of the tag height sets the room left for the numbers; the second pass refines it.
 */
export function frameCabinet(camera: THREE.PerspectiveCamera, size: number, stageHeightPixels: number) {
  const first = fit(camera, size, stageHeightPixels, 0.3);
  const { distance, centerY, labelHeight } = fit(camera, size, stageHeightPixels, first.labelHeight);
  camera.position.set(0, centerY + distance * TILT, distance);
  camera.lookAt(0, centerY, 0);
  return labelHeight;
}
