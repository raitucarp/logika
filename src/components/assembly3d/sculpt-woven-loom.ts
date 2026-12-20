import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { place } from "./sculpt-coordinate-bridge";
import { glazeMaterial, woodMaterial } from "./sculpt-coordinate-materials";

interface PlaceMaterialCellInput {
  row: number;
  column: number;
}

/** Mat layout shared by the woven-mat pieces: 4 × 4 cells, rows (first coordinate) run along z. */
export const MATERIAL_SIZE = 4;
export const CELL = 0.62;
export const MATERIAL_HALF = (MATERIAL_SIZE * CELL) / 2;
/** One colour per member of A; the same order on both axes. */
export const THREAD_COLORS = [0xe0603f, 0xe6b54a, 0x1f9e93, 0x3d6fb8];
/** Height of the plain mat's tile tops above the deck (overlays rest here). */
export const MATERIAL_TOP = 0.12;

export const cellOffset = (index: number) => (index - (MATERIAL_SIZE - 1) / 2) * CELL;

const createMaterialCell = (index: number) => {
  const createRowCell = (otherIndex: number) => ({ row: index, column: otherIndex });
  return map(range(MATERIAL_SIZE), createRowCell);
};
export const MATERIAL_CELLS = flatMap(range(MATERIAL_SIZE), createMaterialCell);

type Along = "x" | "z";

/** A spool of thread lying along the x axis: thread body between two teak flanges. */
function spool(parent: THREE.Object3D, surface: SharedSurfacePack, color: number, along: Along, at: number) {
  const group = new THREE.Group();
  const body = place(
    group,
    new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 24), glazeMaterial(color)),
    0,
    0,
    0
  );
  body.rotation.z = Math.PI / 2;
  const placeFlange = (x: number) => {
    const flange = place(
      group,
      new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 24), woodMaterial(surface.darkTeakPBR)),
      x,
      0,
      0
    );
    flange.rotation.z = Math.PI / 2;
  };
  forEach([-0.15, 0.15], placeFlange);
  if (along === "z") group.rotation.y = Math.PI / 2;
  group.position.set(along === "x" ? at : 0, 0.32, along === "z" ? at : 0);
  parent.add(group);
}

/** One beam of the loom: a teak rail on two posts carrying four spools in the colour order of A. */
function beam(surface: SharedSurfacePack, along: Along) {
  const group = new THREE.Group();
  const length = MATERIAL_SIZE * CELL + 0.3;
  const rail = place(
    group,
    new THREE.Mesh(new THREE.BoxGeometry(length, 0.08, 0.14), woodMaterial(surface.teakPBR)),
    0,
    0.14,
    0
  );
  if (along === "z") rail.rotation.y = Math.PI / 2;
  const placePostOffset = (postOffset: number) =>
    place(
      group,
      new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.5, 12), woodMaterial(surface.darkTeakPBR)),
      along === "x" ? postOffset : 0,
      0.25,
      along === "z" ? postOffset : 0
    );
  forEach([-length / 2, length / 2], placePostOffset);
  const placeThreadSpool = (color: number, index: number) => spool(group, surface, color, along, cellOffset(index));
  forEach(THREAD_COLORS, placeThreadSpool);
  return group;
}

/** Step 1 · two beams with the same four spools: the set A along the rows and again along the columns. */
export function makeThreadBeams(surface: SharedSurfacePack) {
  const group = new THREE.Group();
  const rows = beam(surface, "z");
  rows.position.x = -MATERIAL_HALF - 0.42;
  const columns = beam(surface, "x");
  columns.position.z = -MATERIAL_HALF - 0.42;
  group.add(rows, columns);
  return group;
}

/** Step 2 · the plain pandan mat A × A: one undyed tile for every pair, with coloured edge threads. */
export function makePlainMaterial(surface: SharedSurfacePack) {
  const group = new THREE.Group();
  place(
    group,
    new THREE.Mesh(
      new THREE.BoxGeometry(MATERIAL_HALF * 2 + 0.16, 0.05, MATERIAL_HALF * 2 + 0.16),
      woodMaterial(surface.rattanPBR, 0xc9a35d)
    ),
    0,
    0.025,
    0
  );
  const tileGeometry = new THREE.BoxGeometry(CELL - 0.06, 0.07, CELL - 0.06);
  const placeMaterialCell = ({ row, column }: PlaceMaterialCellInput) =>
    place(
      group,
      new THREE.Mesh(tileGeometry, woodMaterial(surface.rattanPBR, (row + column) % 2 === 0 ? 0xf1dcae : 0xdcc08a)),
      cellOffset(column),
      0.085,
      cellOffset(row)
    );
  forEach(MATERIAL_CELLS, placeMaterialCell);
  const threadGeometry = new THREE.CylinderGeometry(0.018, 0.018, MATERIAL_HALF * 2, 8);
  const placeEdgeThreads = (color: number, index: number) => {
    const row = place(group, new THREE.Mesh(threadGeometry, glazeMaterial(color)), 0, 0.06, cellOffset(index));
    row.rotation.z = Math.PI / 2;
    row.position.x = -MATERIAL_HALF - 0.12;
    row.scale.y = 0.12;
    const column = place(
      group,
      new THREE.Mesh(threadGeometry, glazeMaterial(color)),
      cellOffset(index),
      0.06,
      -MATERIAL_HALF - 0.12
    );
    column.rotation.x = Math.PI / 2;
    column.scale.y = 0.12;
  };
  forEach(THREAD_COLORS, placeEdgeThreads);
  return group;
}
