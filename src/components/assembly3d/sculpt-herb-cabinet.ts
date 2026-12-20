import * as THREE from "three";
import { filter, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { decode, zigzag } from "@/components/formats/labs/pairing-math";
import {
  CAB_HEIGHT,
  CAB_WIDTH,
  CELL_HEIGHT,
  CELL_WIDTH,
  DEPTH,
  PLINTH,
  SIZE,
  cellX,
  cellY,
  cells,
  numberSlip,
  rod,
  type HerbMaterials,
} from "./sculpt-herb-materials";

interface PlaceDrawerFrontInput {
  row: number;
  column: number;
}

interface IsRowAboveZeroInput {
  row: number;
}

const FRONT_Z = DEPTH / 2;

/**
 * Step 1 · the empty teak carcass: plinth, crown, back, sides and the shelves and stiles that make
 * five rows and five columns of cubbies, the array of ℕ × ℕ cut down to 5 × 5.
 */
export function makeHerbCarcass(materials: HerbMaterials) {
  const { darkTeak, teak } = materials;
  const group = new THREE.Group();
  const width = CAB_WIDTH + 0.06;
  const placeSide = (side: number) =>
    place(new THREE.BoxGeometry(0.03, CAB_HEIGHT, DEPTH), teak, (side * width) / 2, PLINTH + CAB_HEIGHT / 2, 0);
  const placeCabinetShelf = (index: number) =>
    place(new THREE.BoxGeometry(width, 0.012, DEPTH), teak, 0, PLINTH + index * CELL_HEIGHT, 0);
  const placeCabinetStile = (index: number) =>
    place(
      new THREE.BoxGeometry(0.012, CAB_HEIGHT, DEPTH),
      teak,
      -width / 2 + index * CELL_WIDTH + 0.03,
      PLINTH + CAB_HEIGHT / 2,
      0
    );
  group.add(
    place(new THREE.BoxGeometry(width + 0.04, PLINTH, DEPTH + 0.04), darkTeak, 0, PLINTH / 2, 0),
    place(new THREE.BoxGeometry(width + 0.1, 0.05, DEPTH + 0.1), darkTeak, 0, PLINTH + CAB_HEIGHT + 0.025, 0),
    place(new THREE.BoxGeometry(width, CAB_HEIGHT, 0.02), darkTeak, 0, PLINTH + CAB_HEIGHT / 2, -DEPTH / 2),
    ...map([-1, 1], placeSide),
    ...map(range(1, SIZE), placeCabinetShelf),
    ...map(range(1, SIZE), placeCabinetStile)
  );
  return group;
}

/** One drawer front with its brass ring pull and a blank paper slip. */
function drawerFront(materials: HerbMaterials) {
  const { front, gold, paper } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(CELL_WIDTH - 0.03, CELL_HEIGHT - 0.03, 0.025), front, 0, 0, 0));
  const ring = place(new THREE.TorusGeometry(0.022, 0.005, 8, 16), gold, 0, -CELL_HEIGHT * 0.2, 0.02);
  group.add(ring, place(new THREE.BoxGeometry(0.02, 0.014, 0.014), gold, 0, -CELL_HEIGHT * 0.2 + 0.022, 0.016));
  group.add(place(new THREE.PlaneGeometry(CELL_WIDTH * 0.45, CELL_HEIGHT * 0.3), paper, 0, CELL_HEIGHT * 0.15, 0.0135));
  return group;
}

/** Step 2 · twenty-five drawers, one for every pair ⟨n, m⟩ with n, m < 5: row n, column m. */
export function makeHerbDrawers(materials: HerbMaterials) {
  const group = new THREE.Group();
  const placeDrawerFront = ({ row, column }: PlaceDrawerFrontInput) => {
    const otherGroup = drawerFront(materials);
    otherGroup.position.set(cellX(column), cellY(row), FRONT_Z);
    group.add(otherGroup);
  };
  forEach(cells, placeDrawerFront);
  return group;
}

/**
 * Step 3 · gold slips on row 0: 0, 1, 3, 6, 10, the triangular numbers. Drawer ⟨0, d⟩ is the head of
 * aisle d, and its code is 0 + 1 + … + d.
 */
export function makeTriangleSlips(materials: HerbMaterials) {
  const group = new THREE.Group();
  const placeTriangularSlip = (index: number) => {
    const slip = numberSlip(String(zigzag({ first: 0, second: index })), "#ebc163");
    slip.position.set(cellX(index), cellY(0) + CELL_HEIGHT * 0.15, FRONT_Z + 0.016);
    group.add(slip);
  };
  forEach(range(SIZE), placeTriangularSlip);
  group.add(
    place(new THREE.BoxGeometry(CAB_WIDTH, 0.015, 0.02), materials.gold, 0, PLINTH + CAB_HEIGHT - 0.012, FRONT_Z + 0.02)
  );
  return group;
}

const createPin = (index: number) => {
  const drawer = decode(index);
  return new THREE.Vector3(cellX(drawer.second), cellY(drawer.first) - CELL_HEIGHT * 0.05, FRONT_Z + 0.035);
};

/** Step 4 · the red counting thread, pinned to every front in zig-zag order 0, 1, 2, …, 14 (five short diagonals). */
export function makeZigzagThread(materials: HerbMaterials) {
  const { gold, thread } = materials;
  const group = new THREE.Group();
  const count = (SIZE * (SIZE + 1)) / 2;
  const pins = map(range(count), createPin);
  const pinCountingThread = (at: THREE.Vector3, index: number) => {
    group.add(place(new THREE.SphereGeometry(0.012, 10, 8), index === 0 ? gold : thread, at.x, at.y, at.z));
    if (index > 0) group.add(rod(thread, pins[index - 1], at, 0.006));
  };
  forEach(pins, pinCountingThread);
  return group;
}

const isRowAboveZero = ({ row }: IsRowAboveZeroInput) => row > 0;

interface PickedDrawer {
  readonly first: number;
  readonly second: number;
}

/** Code slips for every drawer below row 0 (the ledger copied onto the fronts), the one of `pick` in gold. */
export function makeCodeSlips(pick: PickedDrawer) {
  const group = new THREE.Group();
  const placeCodeSlip = ({ row, column }: PlaceDrawerFrontInput) => {
    const isChosen = row === pick.first && column === pick.second;
    const slip = numberSlip(String(zigzag({ first: row, second: column })), isChosen ? "#ebc163" : "#f1e3c4");
    slip.position.set(cellX(column), cellY(row) + CELL_HEIGHT * 0.15, FRONT_Z + 0.017);
    group.add(slip);
  };
  forEach(filter(cells, isRowAboveZero), placeCodeSlip);
  return group;
}
