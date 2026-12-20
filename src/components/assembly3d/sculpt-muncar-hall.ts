import * as THREE from "three";
import { flatMap, forEach } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { muncarPlate, type MuncarMaterials } from "./sculpt-muncar-materials";
import { BOARD_SIZE, PEG_ORIGIN_X, PEG_ORIGIN_Z, GAP, NATS, PLATE_HEIGHT, pegX, pegZ } from "./sculpt-muncar-example";

interface AddCornerInput {
  x: number;
  z: number;
}
/** Top of the low table the ledger board lies on, above the floor. */
export const TABLE_TOP = 0.3;
const BOARD = {
  x0: PEG_ORIGIN_X - 0.5,
  x1: pegX(BOARD_SIZE - 1) + 0.28,
  z0: pegZ(BOARD_SIZE - 1) - 0.28,
  z1: PEG_ORIGIN_Z + 0.5,
};
/** The steel columns stand just outside the table, so the hall frames the board and not the whole floor. */
const COLUMNS = { x0: BOARD.x0 - 0.2, x1: BOARD.x1 + 0.2, z0: BOARD.z0 - 0.2, z1: BOARD.z1 + 0.2 };
/** Plates stand on the board's edge with their lower rim just above its top. */
const PLATE_Y = TABLE_TOP + 0.05 + PLATE_HEIGHT / 2;

const createCorner = (x: number) => [
  { x, z: COLUMNS.z0 },
  { x, z: COLUMNS.z1 },
];

/**
 * Step 1 · the hall: four blue steel columns with a tie beam, and the low teak table the ledger board will lie on.
 * Origin at the floor's top, in world x and z.
 */
export function makeHall(materials: MuncarMaterials) {
  const { steel, teak, darkTeak } = materials;
  const group = new THREE.Group();
  const corners = flatMap([COLUMNS.x0, COLUMNS.x1], createCorner);
  const addCorner = ({ x, z }: AddCornerInput) =>
    group.add(place(new THREE.BoxGeometry(0.09, 1.7, 0.09), steel, x, 0.85, z));
  forEach(corners, addCorner);
  const placeTieBeam = (z: number) =>
    group.add(
      place(new THREE.BoxGeometry(COLUMNS.x1 - COLUMNS.x0, 0.07, 0.07), steel, (COLUMNS.x0 + COLUMNS.x1) / 2, 1.7, z)
    );
  forEach([COLUMNS.z0, COLUMNS.z1], placeTieBeam);
  const textWidth = BOARD.x1 - BOARD.x0 + 0.1;
  const tableDepth = BOARD.z1 - BOARD.z0 + 0.1;
  const centerX = (BOARD.x0 + BOARD.x1) / 2;
  const centerZ = (BOARD.z0 + BOARD.z1) / 2;
  group.add(place(new THREE.BoxGeometry(textWidth, 0.05, tableDepth), teak, centerX, TABLE_TOP - 0.025, centerZ));
  const placeTableLeg = ([screenX, size]: number[]) =>
    group.add(
      place(
        new THREE.BoxGeometry(0.07, TABLE_TOP - 0.05, 0.07),
        darkTeak,
        centerX + (screenX * (textWidth - 0.14)) / 2,
        (TABLE_TOP - 0.05) / 2,
        centerZ + (size * (tableDepth - 0.14)) / 2
      )
    );
  forEach(
    [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ],
    placeTableLeg
  );
  return group;
}

/**
 * Step 2 · the ledger board ℕ²: a dark green board with one cream peg per slip ⟨m, k⟩ (masuk m along the front,
 * keluar k going back), and painted number plates 0 … 6: blue-lettered ones for masuk along the front edge (the
 * colour of crates in), red-lettered ones for keluar along the left edge (the colour of crates out).
 */
export function makeBoard(materials: MuncarMaterials) {
  const { board, peg } = materials;
  const group = new THREE.Group();
  group.add(
    place(
      new THREE.BoxGeometry(BOARD.x1 - BOARD.x0, 0.04, BOARD.z1 - BOARD.z0),
      board,
      (BOARD.x0 + BOARD.x1) / 2,
      TABLE_TOP + 0.02,
      (BOARD.z0 + BOARD.z1) / 2
    )
  );
  const pegGeometry = new THREE.CylinderGeometry(0.035, 0.045, 0.1, 10);
  const placePegRow = (nat: number) => {
    const addNat = (otherNat: number) =>
      group.add(place(pegGeometry, peg, pegX(otherNat), TABLE_TOP + 0.09, pegZ(nat)));
    return forEach(NATS, addNat);
  };
  forEach(NATS, placePegRow);
  const placeNumberPlates = (nat: number) => {
    const front = muncarPlate(String(nat), GAP - 0.05, PLATE_HEIGHT, "#1f4f73");
    front.position.set(pegX(nat), PLATE_Y, PEG_ORIGIN_Z + 0.36);
    front.rotation.x = -0.5;
    // The keluar plates stand along the left edge facing into the board (+x), so none hides the next.
    const side = muncarPlate(String(nat), GAP - 0.05, PLATE_HEIGHT, "#8a3a26");
    side.position.set(PEG_ORIGIN_X - 0.3, PLATE_Y, pegZ(nat));
    side.rotation.y = Math.PI / 2;
    side.rotateX(-0.5);
    group.add(front, side);
  };
  forEach(NATS, placeNumberPlates);
  return group;
}
