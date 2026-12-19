import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { glazeMat, place, woodMat } from "./sculpt-coordinate-bridge";

/** Mat layout shared by the woven-mat pieces: 4 × 4 cells, rows (first coordinate) run along z. */
export const MAT_SIZE = 4;
export const CELL = 0.62;
export const MAT_HALF = (MAT_SIZE * CELL) / 2;
/** One colour per member of A; the same order on both axes. */
export const THREAD_COLORS = [0xe0603f, 0xe6b54a, 0x1f9e93, 0x3d6fb8];
/** Height of the plain mat's tile tops above the deck (overlays rest here). */
export const MAT_TOP = 0.12;

export const cellOffset = (idx: number) => (idx - (MAT_SIZE - 1) / 2) * CELL;
export const MAT_CELLS = flatMap(range(MAT_SIZE), (i) => map(range(MAT_SIZE), (j) => ({ i, j })));

/** A spool of thread lying along the x axis: thread body between two teak flanges. */
function spool(parent: THREE.Object3D, pbr: SharedPBRPack, color: number, along: "x" | "z", at: number) {
  const group = new THREE.Group();
  const body = place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 24), glazeMat(color)), 0, 0, 0);
  body.rotation.z = Math.PI / 2;
  forEach([-0.15, 0.15], (x) => {
    const flange = place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 24), woodMat(pbr.darkTeakPBR)), x, 0, 0);
    flange.rotation.z = Math.PI / 2;
  });
  if (along === "z") group.rotation.y = Math.PI / 2;
  group.position.set(along === "x" ? at : 0, 0.32, along === "z" ? at : 0);
  parent.add(group);
}

/** One beam of the loom: a teak rail on two posts carrying four spools in the colour order of A. */
function beam(pbr: SharedPBRPack, along: "x" | "z") {
  const group = new THREE.Group();
  const len = MAT_SIZE * CELL + 0.3;
  const rail = place(group, new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.14), woodMat(pbr.teakPBR)), 0, 0.14, 0);
  if (along === "z") rail.rotation.y = Math.PI / 2;
  forEach([-len / 2, len / 2], (p) =>
    place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.5, 12), woodMat(pbr.darkTeakPBR)),
      along === "x" ? p : 0, 0.25, along === "z" ? p : 0)
  );
  forEach(THREAD_COLORS, (color, k) => spool(group, pbr, color, along, cellOffset(k)));
  return group;
}

/** Step 1 · two beams with the same four spools: the set A along the rows and again along the columns. */
export function makeThreadBeams(pbr: SharedPBRPack) {
  const group = new THREE.Group();
  const rows = beam(pbr, "z");
  rows.position.x = -MAT_HALF - 0.42;
  const cols = beam(pbr, "x");
  cols.position.z = -MAT_HALF - 0.42;
  group.add(rows, cols);
  return group;
}

/** Step 2 · the plain pandan mat A × A: one undyed tile for every pair, with coloured edge threads. */
export function makePlainMat(pbr: SharedPBRPack) {
  const group = new THREE.Group();
  place(group, new THREE.Mesh(new THREE.BoxGeometry(MAT_HALF * 2 + 0.16, 0.05, MAT_HALF * 2 + 0.16), woodMat(pbr.rattanPBR, 0xc9a35d)), 0, 0.025, 0);
  const tileGeo = new THREE.BoxGeometry(CELL - 0.06, 0.07, CELL - 0.06);
  forEach(MAT_CELLS, ({ i, j }) =>
    place(group, new THREE.Mesh(tileGeo, woodMat(pbr.rattanPBR, (i + j) % 2 === 0 ? 0xf1dcae : 0xdcc08a)), cellOffset(j), 0.085, cellOffset(i))
  );
  const threadGeo = new THREE.CylinderGeometry(0.018, 0.018, MAT_HALF * 2, 8);
  forEach(THREAD_COLORS, (color, k) => {
    const row = place(group, new THREE.Mesh(threadGeo, glazeMat(color)), 0, 0.06, cellOffset(k));
    row.rotation.z = Math.PI / 2;
    row.position.x = -MAT_HALF - 0.12;
    row.scale.y = 0.12;
    const col = place(group, new THREE.Mesh(threadGeo, glazeMat(color)), cellOffset(k), 0.06, -MAT_HALF - 0.12);
    col.rotation.x = Math.PI / 2;
    col.scale.y = 0.12;
  });
  return group;
}
