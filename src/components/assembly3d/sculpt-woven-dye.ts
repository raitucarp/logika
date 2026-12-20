import * as THREE from "three";
import { filter, forEach, includes } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { place } from "./sculpt-coordinate-bridge";
import { brassMaterial, ceramicMaterial, glazeMaterial, woodMaterial } from "./sculpt-coordinate-materials";
import { CELL, MATERIAL_CELLS, MATERIAL_HALF, MATERIAL_TOP, cellOffset } from "./sculpt-woven-loom";

interface IsRowOfColumnInput {
  row: number;
  column: number;
}

type PlaceDyePotInput = (index: number, innerIndex: number) => boolean;

const RAISE = 0.12;
const CORAL = 0xe0603f;
const TEAL = 0x1f9e93;

/** A raised, dyed tile sitting on the plain mat at cell ⟨i, j⟩. */
function dyedTile(parent: THREE.Object3D, material: THREE.Material, index: number, innerIndex: number) {
  place(
    parent,
    new THREE.Mesh(new THREE.BoxGeometry(CELL - 0.12, RAISE, CELL - 0.12), material),
    cellOffset(innerIndex),
    MATERIAL_TOP + RAISE / 2,
    cellOffset(index)
  );
}

const isRowOfColumn = ({ row, column }: IsRowOfColumnInput) => row === column;

/** Step 3 · the identity relation: gold tiles on the diagonal ⟨x, x⟩, joined by a gold cord. */
export function makeGoldDiagonal() {
  const group = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 });
  const dyeDiagonalCell = ({ row, column }: IsRowOfColumnInput) => dyedTile(group, gold, row, column);
  forEach(filter(MATERIAL_CELLS, isRowOfColumn), dyeDiagonalCell);
  const cord = place(
    group,
    new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, MATERIAL_HALF * 2 * Math.SQRT2, 10), brassMaterial()),
    0,
    MATERIAL_TOP + RAISE + 0.02,
    0
  );
  cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 1).normalize());
  return group;
}

const isNotColumn = ({ row, column }: IsRowOfColumnInput) => row !== column;

/** Step 4 · coral tiles above the diagonal (x < y) and teal tiles below it (x > y). */
export function makeTriangleDyes() {
  const group = new THREE.Group();
  const coral = glazeMaterial(CORAL);
  const teal = glazeMaterial(TEAL);
  const dyeTriangleCell = ({ row, column }: IsRowOfColumnInput) =>
    dyedTile(group, row < column ? coral : teal, row, column);
  forEach(filter(MATERIAL_CELLS, isNotColumn), dyeTriangleCell);
  return group;
}

/** A small 4 × 4 sample mat on a teak board, standing tilted behind its pot like a signboard. */
function sampleBoard(surface: SharedSurfacePack, dyed: PlaceDyePotInput, color: number) {
  const board = new THREE.Group();
  const plain = glazeMaterial(0xeedbb0);
  const ink = glazeMaterial(color);
  const cellSize = 0.09;
  place(board, new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.44), woodMaterial(surface.teakPBR)), 0, 0, 0);
  const placeMaterialCell = ({ row, column }: IsRowOfColumnInput) =>
    place(
      board,
      new THREE.Mesh(new THREE.BoxGeometry(cellSize - 0.012, 0.025, cellSize - 0.012), dyed(row, column) ? ink : plain),
      (column - 1.5) * cellSize,
      0.026,
      (row - 1.5) * cellSize
    );
  forEach(MATERIAL_CELLS, placeMaterialCell);
  board.rotation.x = Math.PI / 2 - 0.35;
  return board;
}

/** Step 5 · three clay dye pots: an undyed sample (∅), a fully dyed one (A²), and a free motif. */
export function makeDyePots(surface: SharedSurfacePack) {
  const group = new THREE.Group();
  const clay = ceramicMaterial(surface.clayPBR);
  const motif = ["0-2", "1-0", "1-3", "2-2", "3-1"];
  const samples: [(index: number, innerIndex: number) => boolean, number][] = [
    [() => false, CORAL],
    [() => true, CORAL],
    [(index, innerIndex) => includes(motif, `${index}-${innerIndex}`), TEAL],
  ];
  const placeDyePot = ([dyed, color]: [PlaceDyePotInput, number], index: number) => {
    const x = (index - 1) * 0.62;
    const pot = place(group, new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), clay), x, 0.22, 0);
    pot.scale.y = 0.9;
    place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.08, 24), clay), x, 0.44, 0);
    if (index > 0)
      place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 24), glazeMaterial(color)), x, 0.485, 0);
    const board = sampleBoard(surface, dyed, color);
    board.position.set(x, 0.25, -0.38);
    group.add(board);
  };
  forEach(samples, placeDyePot);
  return group;
}
