import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { FIRST_COLORS, SECOND_COLORS, brassMat, glazeMat, place, woodMat } from "./sculpt-coordinate-bridge";

/** Grid layout shared by the piers (step 3) and the floor (step 4): rows = A, columns = B. */
export const ROW_Z = [-0.45, 0.45];
export const COL_X = [-0.9, 0, 0.9];
const PIER_A_X = -1.62;
const PIER_B_Z = -1.3;

function bollard(parent: THREE.Object3D, color: number, x: number, z: number) {
  place(parent, new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 18), glazeMat(color)), x, 0.24, z);
  const rope = place(parent, new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 10, 24), brassMat()), x, 0.2, z);
  rope.rotation.x = Math.PI / 2;
}

function stilts(parent: THREE.Object3D, pbr: SharedPBRPack, points: [number, number][]) {
  const mat = woodMat(pbr.darkTeakPBR);
  forEach(points, ([x, z]) =>
    place(parent, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.5, 12), mat), x, -0.2, z)
  );
}

/** Step 3 · the two axes: pier A (first coordinates) and pier B (second coordinates) at right angles. */
export function makeAxisPiers(pbr: SharedPBRPack) {
  const group = new THREE.Group();
  const deckMat = woodMat(pbr.teakPBR);
  place(group, new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 2.3), deckMat), PIER_A_X, 0.06, -0.15);
  place(group, new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.4), deckMat), -0.02, 0.06, PIER_B_Z);
  forEach(ROW_Z, (z, i) => bollard(group, FIRST_COLORS[i], PIER_A_X, z));
  forEach(COL_X, (x, i) => bollard(group, SECOND_COLORS[i], x, PIER_B_Z));
  stilts(group, pbr, [
    [PIER_A_X, 0.9], [PIER_A_X, 0], [PIER_A_X, -0.9],
    [-1.4, PIER_B_Z], [-0.45, PIER_B_Z], [0.45, PIER_B_Z], [1.4, PIER_B_Z],
  ]);
  return group;
}

/** Step 4 · A × B as a bridge floor: one plank per pair, its inlay split into first | second colour. */
export function makeGridFloor(pbr: SharedPBRPack) {
  const group = new THREE.Group();
  const plankMat = woodMat(pbr.teakPBR, 0xf1dcc0);
  const halfGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 28, 1, false, 0, Math.PI);
  const cells = flatMap(ROW_Z, (z, r) => map(COL_X, (x, c) => ({ x, z, r, c })));
  forEach(cells, ({ x, z, r, c }) => {
    place(group, new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 0.82), plankMat), x, 0.04, z);
    const first = place(group, new THREE.Mesh(halfGeo, glazeMat(FIRST_COLORS[r])), x, 0.1, z);
    first.rotation.y = Math.PI;
    place(group, new THREE.Mesh(halfGeo, glazeMat(SECOND_COLORS[c])), x, 0.1, z);
  });
  const railMat = woodMat(pbr.rattanPBR, 0xc9a35d);
  forEach([-1, 1], (side) =>
    place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 12), railMat), 0, 0.3, side * 0.9)
      .rotateZ(Math.PI / 2)
  );
  forEach([-1.35, 1.35], (x) =>
    forEach([-0.9, 0.9], (z) =>
      place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 10), railMat), x, 0.16, z)
    )
  );
  return group;
}

function lantern(parent: THREE.Object3D, color: number, x: number, y: number, z: number) {
  const body = place(
    parent,
    new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 22, 18),
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, emissive: color, emissiveIntensity: 0.35, clearcoat: 0.6 })
    ),
    x, y, z
  );
  body.scale.y = 1.2;
  const capGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.03, 14);
  place(parent, new THREE.Mesh(capGeo, brassMat()), x, y + 0.16, z);
  place(parent, new THREE.Mesh(capGeo, brassMat()), x, y - 0.16, z);
}

/** Step 5 · A³ as a tower: 2 × 2 × 2 lanterns, one per triple; colour follows the first coordinate. */
export function makeLanternTower(pbr: SharedPBRPack) {
  const group = new THREE.Group();
  const pole = woodMat(pbr.rattanPBR, 0xc9a35d);
  const offs = [-0.26, 0.26];
  forEach(offs, (x) =>
    forEach(offs, (z) => place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.3, 12), pole), x * 1.45, 0.65, z * 1.45))
  );
  forEach([0.12, 0.62, 1.12], (y) =>
    place(group, new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.84), woodMat(pbr.darkTeakPBR)), 0, y, 0)
  );
  const pts = flatMap(range(2), (lx) => flatMap(range(2), (ly) => map(range(2), (lz) => ({ lx, ly, lz }))));
  forEach(pts, ({ lx, ly, lz }) => lantern(group, FIRST_COLORS[lx], offs[lx], 0.34 + ly * 0.5, offs[lz]));
  const roof = place(group, new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.38, 4), woodMat(pbr.teakPBR)), 0, 1.5, 0);
  roof.rotation.y = Math.PI / 4;
  return group;
}
