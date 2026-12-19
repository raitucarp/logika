import * as THREE from "three";
import { flatMap, forEach } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { muncarPlate, type MuncarMats } from "./sculpt-muncar-mats";
import { BOARD_SIZE, BX0, BZ0, GAP, NATS, PLATE_H, pegX, pegZ } from "./sculpt-muncar-example";

/** The floor slab of the hall, from back (−z, the harbour) to front. */
const FLOOR = { x0: -2.6, x1: 3.4, z0: -3.0, z1: 2.4 };
/** Top of the low table the ledger board lies on, above the floor. */
export const TABLE_TOP = 0.3;
const BOARD = { x0: BX0 - 0.5, x1: pegX(BOARD_SIZE - 1) + 0.28, z0: pegZ(BOARD_SIZE - 1) - 0.28, z1: BZ0 + 0.5 };
/** The steel columns stand just outside the table, so the hall frames the board and not the whole floor. */
const COLS = { x0: BOARD.x0 - 0.2, x1: BOARD.x1 + 0.2, z0: BOARD.z0 - 0.2, z1: BOARD.z1 + 0.2 };
/** Plates stand on the board's edge with their lower rim just above its top. */
const PLATE_Y = TABLE_TOP + 0.05 + PLATE_H / 2;

/** A slerek purse-seine boat of Muncar: a long bright hull with high painted posts at bow and stern. */
function slerek(mats: MuncarMats, hull: THREE.Material, trim: THREE.Material) {
  const group = new THREE.Group();
  const body = place(new THREE.CapsuleGeometry(0.11, 1.0, 4, 12), hull, 0, 0.05, 0);
  body.rotation.z = Math.PI / 2;
  body.scale.set(1, 1, 0.55);
  group.add(body, place(new THREE.BoxGeometry(1.1, 0.03, 0.11), trim, 0, 0.14, 0));
  forEach([-1, 1], (side) => {
    const post = place(new THREE.BoxGeometry(0.05, 0.32, 0.09), trim, side * 0.6, 0.22, 0);
    post.rotation.z = -side * 0.35;
    group.add(post);
  });
  group.add(place(new THREE.BoxGeometry(0.28, 0.16, 0.12), mats.darkTeak, 0.1, 0.2, 0));
  return group;
}

/** The ground of the scene (not a part): the washed-concrete floor, the harbour water behind it, two slerek boats. */
export function buildHallBase(root: THREE.Group, mats: MuncarMats, floorY: number) {
  const { concrete, sea, crateOut, gold, ribbonTeal, shirtWhite } = mats;
  const width = FLOOR.x1 - FLOOR.x0;
  const d = FLOOR.z1 - FLOOR.z0;
  root.add(place(new THREE.BoxGeometry(width, 0.12, d), concrete, (FLOOR.x0 + FLOOR.x1) / 2, floorY - 0.06, (FLOOR.z0 + FLOOR.z1) / 2));
  const water = place(new THREE.BoxGeometry(width, 0.06, 0.9), sea, (FLOOR.x0 + FLOOR.x1) / 2, floorY - 0.1, FLOOR.z0 - 0.45);
  water.castShadow = false;
  root.add(water);
  const a = slerek(mats, crateOut, gold);
  a.position.set(-1.3, floorY - 0.06, FLOOR.z0 - 0.4);
  const b = slerek(mats, ribbonTeal, shirtWhite);
  b.position.set(1.5, floorY - 0.06, FLOOR.z0 - 0.55);
  root.add(a, b);
}

/**
 * Step 1 · the hall: four blue steel columns with a tie beam, and the low teak table the ledger board will lie on.
 * Origin at the floor's top, in world x and z.
 */
export function makeHall(mats: MuncarMats) {
  const { steel, teak, darkTeak } = mats;
  const group = new THREE.Group();
  const corners = flatMap([COLS.x0, COLS.x1], (x) => [{ x, z: COLS.z0 }, { x, z: COLS.z1 }]);
  forEach(corners, ({ x, z }) => group.add(place(new THREE.BoxGeometry(0.09, 1.7, 0.09), steel, x, 0.85, z)));
  forEach([COLS.z0, COLS.z1], (z) => group.add(place(new THREE.BoxGeometry(COLS.x1 - COLS.x0, 0.07, 0.07), steel, (COLS.x0 + COLS.x1) / 2, 1.7, z)));
  const tw = BOARD.x1 - BOARD.x0 + 0.1;
  const td = BOARD.z1 - BOARD.z0 + 0.1;
  const cx = (BOARD.x0 + BOARD.x1) / 2;
  const cz = (BOARD.z0 + BOARD.z1) / 2;
  group.add(place(new THREE.BoxGeometry(tw, 0.05, td), teak, cx, TABLE_TOP - 0.025, cz));
  forEach([[-1, -1], [-1, 1], [1, -1], [1, 1]], ([sx, sz]) =>
    group.add(place(new THREE.BoxGeometry(0.07, TABLE_TOP - 0.05, 0.07), darkTeak, cx + (sx * (tw - 0.14)) / 2, (TABLE_TOP - 0.05) / 2, cz + (sz * (td - 0.14)) / 2))
  );
  return group;
}

/**
 * Step 2 · the ledger board ℕ²: a dark green board with one cream peg per slip ⟨m, k⟩ (masuk m along the front,
 * keluar k going back), and painted number plates 0 … 6: blue-lettered ones for masuk along the front edge (the
 * colour of crates in), red-lettered ones for keluar along the left edge (the colour of crates out).
 */
export function makeBoard(mats: MuncarMats) {
  const { board, peg } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(BOARD.x1 - BOARD.x0, 0.04, BOARD.z1 - BOARD.z0), board, (BOARD.x0 + BOARD.x1) / 2, TABLE_TOP + 0.02, (BOARD.z0 + BOARD.z1) / 2));
  const pegGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.1, 10);
  forEach(NATS, (k) => forEach(NATS, (m) => group.add(place(pegGeo, peg, pegX(m), TABLE_TOP + 0.09, pegZ(k)))));
  forEach(NATS, (n) => {
    const front = muncarPlate(String(n), GAP - 0.05, PLATE_H, "#1f4f73");
    front.position.set(pegX(n), PLATE_Y, BZ0 + 0.36);
    front.rotation.x = -0.5;
    // The keluar plates stand along the left edge facing into the board (+x), so none hides the next.
    const side = muncarPlate(String(n), GAP - 0.05, PLATE_H, "#8a3a26");
    side.position.set(BX0 - 0.3, PLATE_Y, pegZ(n));
    side.rotation.y = Math.PI / 2;
    side.rotateX(-0.5);
    group.add(front, side);
  });
  return group;
}
