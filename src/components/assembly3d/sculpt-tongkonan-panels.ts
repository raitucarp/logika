import * as THREE from "three";
import { forEach } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-materials";
import {
  FLOOR_TOP,
  FLOOR_SIDE,
  PANEL_SIDE,
  SIDE,
  TAG,
  BOARD_WIDTH,
  squareFrame,
  type TongkonanMaterials,
} from "./sculpt-tongkonan-materials";

const OVERLAP_SIDE = 2 * PANEL_SIDE - FLOOR_SIDE;
const CORNER_SIDE = FLOOR_SIDE - PANEL_SIDE;
/** Centres (relative to the floor's centre) of panel A (front-left), panel B (back-right) and the bare corners. */
export const FIRST_PANEL_CENTER = new THREE.Vector3(
  -SIDE / 2 + (PANEL_SIDE * BOARD_WIDTH) / 2,
  0,
  SIDE / 2 - (PANEL_SIDE * BOARD_WIDTH) / 2
);
export const SECOND_PANEL_CENTER = new THREE.Vector3(
  SIDE / 2 - (PANEL_SIDE * BOARD_WIDTH) / 2,
  0,
  -SIDE / 2 + (PANEL_SIDE * BOARD_WIDTH) / 2
);
const CORNERS = [
  new THREE.Vector3(-SIDE / 2 + (CORNER_SIDE * BOARD_WIDTH) / 2, 0, -SIDE / 2 + (CORNER_SIDE * BOARD_WIDTH) / 2),
  new THREE.Vector3(SIDE / 2 - (CORNER_SIDE * BOARD_WIDTH) / 2, 0, SIDE / 2 - (CORNER_SIDE * BOARD_WIDTH) / 2),
];

const plate = (sideLength: number) => card(String(sideLength), "#f4e6c4", "#3b2414", TAG.width, TAG.height);

type MakePanelWhich = "a" | "b";

/**
 * Steps 2 and 3 · a carved panel of side n = 5 boards: A (red ground) lies flat in the front-left corner, B (yellow
 * ground) one panel-thickness higher in the back-right corner, so it rests over A where they overlap. Each carries
 * a plate with its side. Origin at the panel's centre on the floor top.
 */
export function makePanel(materials: TongkonanMaterials, which: MakePanelWhich) {
  const { carvedFirst, carvedSecond } = materials;
  const group = new THREE.Group();
  const width = PANEL_SIDE * BOARD_WIDTH;
  const lift = which === "a" ? 0.025 : 0.075;
  group.add(
    place(new THREE.BoxGeometry(width, 0.05, width), which === "a" ? carvedFirst : carvedSecond, 0, FLOOR_TOP + lift, 0)
  );
  const tag = plate(PANEL_SIDE);
  tag.position.set(
    which === "a" ? -width / 2 + (CORNER_SIDE * BOARD_WIDTH) / 2 : width / 2 - (CORNER_SIDE * BOARD_WIDTH) / 2,
    FLOOR_TOP + lift + 0.08,
    width / 2 + 0.01
  );
  group.add(tag);
  return group;
}

/**
 * Step 4 · the overlap: an orange frame and a clear orange sheet over the square where the panels overlap, side
 * p = 2n − m = 3, area p² = 9. Origin at the floor's centre (which is also the overlap's centre).
 */
export function makeOverlap(materials: TongkonanMaterials) {
  const { orange, overlap } = materials;
  const width = OVERLAP_SIDE * BOARD_WIDTH;
  const group = squareFrame(width, orange, FLOOR_TOP + 0.12);
  group.add(place(new THREE.BoxGeometry(width, 0.01, width), overlap, 0, FLOOR_TOP + 0.11, 0));
  const tag = plate(OVERLAP_SIDE);
  tag.position.set(0, FLOOR_TOP + 0.2, width / 2 + 0.02);
  group.add(tag);
  return group;
}

/**
 * Step 5 · the two corners no panel covers, back-left and front-right, each of side q = m − n = 2: teal frames on
 * clear teal sheets, 2q² = 8 boards in all. Origin at the floor's centre.
 */
export function makeCorners(materials: TongkonanMaterials) {
  const { teal, open } = materials;
  const group = new THREE.Group();
  const width = CORNER_SIDE * BOARD_WIDTH;
  const placeOpenCorner = ({ x, z }: THREE.Vector3) => {
    const frame = squareFrame(width - 0.04, teal, FLOOR_TOP + 0.02, 0.03);
    frame.position.set(x, 0, z);
    const sheet = place(new THREE.BoxGeometry(width - 0.04, 0.008, width - 0.04), open, x, FLOOR_TOP + 0.008, z);
    const tag = plate(CORNER_SIDE);
    tag.position.set(x, FLOOR_TOP + 0.1, z + width / 2 - 0.02);
    group.add(frame, sheet, tag);
  };
  forEach(CORNERS, placeOpenCorner);
  return group;
}
