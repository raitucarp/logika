import * as THREE from "three";
import { CELL_H, CELL_W, PLINTH, TAG_FONT } from "./pai-cabinet-props";

/** The cabinet with its row and column numbers fills 70% of the stage, leaving a 0.15 margin on each side. */
const FILL = 0.7;
/** Gap between the cabinet and its row / column numbers (scene units). */
export const LABEL_GAP = 0.06;
/** Text size of the slips and numbers: 15 CSS px on wide stages, 12.5 px on phone-sized ones. */
const FONT_WIDE = 15;
const FONT_NARROW = 12.5;
const NARROW_PX = 640;
/** How far the camera looks down on the cabinet (rise per unit of distance). */
const TILT = 0.14;
/** Width / height of the row-number tags. */
const ROW_TAG_ASPECT = 1.5;

/** Outer half-width and top of the cabinet carcass for a size × size cabinet. */
export const cabinetBox = (size: number) => ({ half: (size * CELL_W + 0.22) / 2, top: PLINTH + size * CELL_H + 0.06 });

/** Camera distance that fits the cabinet plus room for tags of height `labelH`, and the tag height that distance asks for. */
function fit(camera: THREE.PerspectiveCamera, size: number, stageHeightPx: number, labelH: number) {
  const box = cabinetBox(size);
  const width = 2 * (box.half + LABEL_GAP + labelH * ROW_TAG_ASPECT);
  const height = box.top + LABEL_GAP + labelH;
  const span = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dist = Math.max(height / (FILL * span), width / (FILL * span * camera.aspect));
  const pxPerUnit = stageHeightPx / (dist * span);
  const font = stageHeightPx * camera.aspect < NARROW_PX ? FONT_NARROW : FONT_WIDE;
  return { dist, cy: height / 2, labelH: font / (TAG_FONT * pxPerUnit) };
}

/**
 * Places the camera so the cabinet and its numbers fill 70% of whichever side of the stage binds, and
 * returns the height (scene units) a tag must have so its text shows at the target CSS size. A first guess
 * of the tag height sets the room left for the numbers; the second pass refines it.
 */
export function frameCabinet(camera: THREE.PerspectiveCamera, size: number, stageHeightPx: number) {
  const first = fit(camera, size, stageHeightPx, 0.3);
  const { dist, cy, labelH } = fit(camera, size, stageHeightPx, first.labelH);
  camera.position.set(0, cy + dist * TILT, dist);
  camera.lookAt(0, cy, 0);
  return labelH;
}
