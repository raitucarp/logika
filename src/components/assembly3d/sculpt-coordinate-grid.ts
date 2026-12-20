import * as THREE from "three";
import { flatMap, forEach, map } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { place } from "./sculpt-coordinate-bridge";
import { FIRST_COLORS, SECOND_COLORS, brassMaterial, glazeMaterial, woodMaterial } from "./sculpt-coordinate-materials";

interface PlacePairPlankInput {
  x: number;
  z: number;
  row: number;
  column: number;
}

/** Grid layout shared by the piers (step 3) and the floor (step 4): rows = A, columns = B. */
export const ROW_Z = [-0.45, 0.45];
export const COLUMN_X = [-0.9, 0, 0.9];
const FIRST_PIER_X = -1.62;
const SECOND_PIER_Z = -1.3;

function bollard(parent: THREE.Object3D, color: number, x: number, z: number) {
  place(parent, new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 18), glazeMaterial(color)), x, 0.24, z);
  const rope = place(parent, new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 10, 24), brassMaterial()), x, 0.2, z);
  rope.rotation.x = Math.PI / 2;
}

function stilts(parent: THREE.Object3D, surface: SharedSurfacePack, points: [number, number][]) {
  const material = woodMaterial(surface.darkTeakPBR);
  const placePoint = ([x, z]: [number, number]) =>
    place(parent, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.5, 12), material), x, -0.2, z);
  forEach(points, placePoint);
}

/** Step 3 · the two axes: pier A (first coordinates) and pier B (second coordinates) at right angles. */
export function makeAxisPiers(surface: SharedSurfacePack) {
  const group = new THREE.Group();
  const deckMaterial = woodMaterial(surface.teakPBR);
  place(group, new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 2.3), deckMaterial), FIRST_PIER_X, 0.06, -0.15);
  place(group, new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.4), deckMaterial), -0.02, 0.06, SECOND_PIER_Z);
  const placeFirstPierBollard = (z: number, index: number) => bollard(group, FIRST_COLORS[index], FIRST_PIER_X, z);
  forEach(ROW_Z, placeFirstPierBollard);
  const placeSecondPierBollard = (x: number, index: number) => bollard(group, SECOND_COLORS[index], x, SECOND_PIER_Z);
  forEach(COLUMN_X, placeSecondPierBollard);
  stilts(group, surface, [
    [FIRST_PIER_X, 0.9],
    [FIRST_PIER_X, 0],
    [FIRST_PIER_X, -0.9],
    [-1.4, SECOND_PIER_Z],
    [-0.45, SECOND_PIER_Z],
    [0.45, SECOND_PIER_Z],
    [1.4, SECOND_PIER_Z],
  ]);
  return group;
}

const createCell = (z: number, index: number) => {
  const describeGridCell = (x: number, otherIndex: number) => ({ x, z, row: index, column: otherIndex });
  return map(COLUMN_X, describeGridCell);
};

/** Step 4 · A × B as a bridge floor: one plank per pair, its inlay split into first | second colour. */
export function makeGridFloor(surface: SharedSurfacePack) {
  const group = new THREE.Group();
  const plankMaterial = woodMaterial(surface.teakPBR, 0xf1dcc0);
  const halfGeometry = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 28, 1, false, 0, Math.PI);
  const cells = flatMap(ROW_Z, createCell);
  const placePairPlank = ({ x, z, row, column }: PlacePairPlankInput) => {
    place(group, new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 0.82), plankMaterial), x, 0.04, z);
    const first = place(group, new THREE.Mesh(halfGeometry, glazeMaterial(FIRST_COLORS[row])), x, 0.1, z);
    first.rotation.y = Math.PI;
    place(group, new THREE.Mesh(halfGeometry, glazeMaterial(SECOND_COLORS[column])), x, 0.1, z);
  };
  forEach(cells, placePairPlank);
  const railMaterial = woodMaterial(surface.rattanPBR, 0xc9a35d);
  const rotateZSide = (side: number) =>
    place(
      group,
      new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 12), railMaterial),
      0,
      0.3,
      side * 0.9
    ).rotateZ(Math.PI / 2);
  forEach([-1, 1], rotateZSide);
  const placeRailPostPair = (x: number) => {
    const placeRailPost = (z: number) =>
      place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 10), railMaterial), x, 0.16, z);
    return forEach([-0.9, 0.9], placeRailPost);
  };
  forEach([-1.35, 1.35], placeRailPostPair);
  return group;
}
