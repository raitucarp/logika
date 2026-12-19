import * as THREE from "three";
import { filter, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { decode, zigzag } from "@/components/formats/labs/pai-math";
import { CAB_H, CAB_W, CELL_H, CELL_W, DEPTH, PLINTH, SIZE, cellX, cellY, cells, numberSlip, rod, type HerbMats } from "./sculpt-herb-mats";

const FRONT_Z = DEPTH / 2;

/**
 * Step 1 · the empty teak carcass: plinth, crown, back, sides and the shelves and stiles that make
 * five rows and five columns of cubbies, the array of ℕ × ℕ cut down to 5 × 5.
 */
export function makeHerbCarcass(mats: HerbMats) {
  const { darkTeak, teak } = mats;
  const group = new THREE.Group();
  const width = CAB_W + 0.06;
  group.add(
    place(new THREE.BoxGeometry(width + 0.04, PLINTH, DEPTH + 0.04), darkTeak, 0, PLINTH / 2, 0),
    place(new THREE.BoxGeometry(width + 0.1, 0.05, DEPTH + 0.1), darkTeak, 0, PLINTH + CAB_H + 0.025, 0),
    place(new THREE.BoxGeometry(width, CAB_H, 0.02), darkTeak, 0, PLINTH + CAB_H / 2, -DEPTH / 2),
    ...map([-1, 1], (side) => place(new THREE.BoxGeometry(0.03, CAB_H, DEPTH), teak, (side * width) / 2, PLINTH + CAB_H / 2, 0)),
    ...map(range(1, SIZE), (n) => place(new THREE.BoxGeometry(width, 0.012, DEPTH), teak, 0, PLINTH + n * CELL_H, 0)),
    ...map(range(1, SIZE), (m) => place(new THREE.BoxGeometry(0.012, CAB_H, DEPTH), teak, -width / 2 + m * CELL_W + 0.03, PLINTH + CAB_H / 2, 0))
  );
  return group;
}

/** One drawer front with its brass ring pull and a blank paper slip. */
function drawerFront(mats: HerbMats) {
  const { front, gold, paper } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(CELL_W - 0.03, CELL_H - 0.03, 0.025), front, 0, 0, 0));
  const ring = place(new THREE.TorusGeometry(0.022, 0.005, 8, 16), gold, 0, -CELL_H * 0.2, 0.02);
  group.add(ring, place(new THREE.BoxGeometry(0.02, 0.014, 0.014), gold, 0, -CELL_H * 0.2 + 0.022, 0.016));
  group.add(place(new THREE.PlaneGeometry(CELL_W * 0.45, CELL_H * 0.3), paper, 0, CELL_H * 0.15, 0.0135));
  return group;
}

/** Step 2 · twenty-five drawers, one for every pair ⟨n, m⟩ with n, m < 5: row n, column m. */
export function makeHerbDrawers(mats: HerbMats) {
  const group = new THREE.Group();
  forEach(cells, ({ n, m }) => {
    const f = drawerFront(mats);
    f.position.set(cellX(m), cellY(n), FRONT_Z);
    group.add(f);
  });
  return group;
}

/**
 * Step 3 · gold slips on row 0: 0, 1, 3, 6, 10, the triangular numbers. Drawer ⟨0, d⟩ is the head of
 * aisle d, and its code is 0 + 1 + … + d.
 */
export function makeTriangleSlips(mats: HerbMats) {
  const group = new THREE.Group();
  forEach(range(SIZE), (m) => {
    const slip = numberSlip(String(zigzag({ n: 0, m })), "#ebc163");
    slip.position.set(cellX(m), cellY(0) + CELL_H * 0.15, FRONT_Z + 0.016);
    group.add(slip);
  });
  group.add(place(new THREE.BoxGeometry(CAB_W, 0.015, 0.02), mats.gold, 0, PLINTH + CAB_H - 0.012, FRONT_Z + 0.02));
  return group;
}

/** Step 4 · the red counting thread, pinned to every front in zig-zag order 0, 1, 2, …, 14 (five short diagonals). */
export function makeZigzagThread(mats: HerbMats) {
  const { gold, thread } = mats;
  const group = new THREE.Group();
  const count = (SIZE * (SIZE + 1)) / 2;
  const pins = map(range(count), (c) => {
    const p = decode(c);
    return new THREE.Vector3(cellX(p.m), cellY(p.n) - CELL_H * 0.05, FRONT_Z + 0.035);
  });
  forEach(pins, (at, i) => {
    group.add(place(new THREE.SphereGeometry(0.012, 10, 8), i === 0 ? gold : thread, at.x, at.y, at.z));
    if (i > 0) group.add(rod(thread, pins[i - 1], at, 0.006));
  });
  return group;
}

/** Code slips for every drawer below row 0 (the ledger copied onto the fronts), the one of `pick` in gold. */
export function makeCodeSlips(pick: { readonly n: number; readonly m: number }) {
  const group = new THREE.Group();
  forEach(filter(cells, ({ n }) => n > 0), ({ n, m }) => {
    const isChosen = n === pick.n && m === pick.m;
    const slip = numberSlip(String(zigzag({ n, m })), isChosen ? "#ebc163" : "#f1e3c4");
    slip.position.set(cellX(m), cellY(n) + CELL_H * 0.15, FRONT_Z + 0.017);
    group.add(slip);
  });
  return group;
}
