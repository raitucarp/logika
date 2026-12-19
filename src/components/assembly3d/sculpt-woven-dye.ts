import * as THREE from "three";
import { filter, forEach, includes } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { brassMat, ceramicMat, glazeMat, place, woodMat } from "./sculpt-coordinate-bridge";
import { CELL, MAT_CELLS, MAT_HALF, MAT_TOP, cellOffset } from "./sculpt-woven-loom";

const RAISE = 0.12;
const CORAL = 0xe0603f;
const TEAL = 0x1f9e93;

/** A raised, dyed tile sitting on the plain mat at cell ⟨i, j⟩. */
function dyedTile(parent: THREE.Object3D, mat: THREE.Material, i: number, j: number) {
  place(parent, new THREE.Mesh(new THREE.BoxGeometry(CELL - 0.12, RAISE, CELL - 0.12), mat), cellOffset(j), MAT_TOP + RAISE / 2, cellOffset(i));
}

/** Step 3 · the identity relation: gold tiles on the diagonal ⟨x, x⟩, joined by a gold cord. */
export function makeGoldDiagonal() {
  const group = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 });
  forEach(filter(MAT_CELLS, ({ i, j }) => i === j), ({ i, j }) => dyedTile(group, gold, i, j));
  const cord = place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, MAT_HALF * 2 * Math.SQRT2, 10), brassMat()), 0, MAT_TOP + RAISE + 0.02, 0);
  cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 1).normalize());
  return group;
}

/** Step 4 · coral tiles above the diagonal (x < y) and teal tiles below it (x > y). */
export function makeTriangleDyes() {
  const group = new THREE.Group();
  const coral = glazeMat(CORAL);
  const teal = glazeMat(TEAL);
  forEach(filter(MAT_CELLS, ({ i, j }) => i !== j), ({ i, j }) => dyedTile(group, i < j ? coral : teal, i, j));
  return group;
}

/** A small 4 × 4 sample mat on a teak board, standing tilted behind its pot like a signboard. */
function sampleBoard(pbr: SharedPBRPack, dyed: (i: number, j: number) => boolean, color: number) {
  const board = new THREE.Group();
  const plain = glazeMat(0xeedbb0);
  const ink = glazeMat(color);
  const s = 0.09;
  place(board, new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.44), woodMat(pbr.teakPBR)), 0, 0, 0);
  forEach(MAT_CELLS, ({ i, j }) =>
    place(board, new THREE.Mesh(new THREE.BoxGeometry(s - 0.012, 0.025, s - 0.012), dyed(i, j) ? ink : plain),
      (j - 1.5) * s, 0.026, (i - 1.5) * s)
  );
  board.rotation.x = Math.PI / 2 - 0.35;
  return board;
}

/** Step 5 · three clay dye pots: an undyed sample (∅), a fully dyed one (A²), and a free motif. */
export function makeDyePots(pbr: SharedPBRPack) {
  const group = new THREE.Group();
  const clay = ceramicMat(pbr.clayPBR);
  const motif = ["0-2", "1-0", "1-3", "2-2", "3-1"];
  const samples: [(i: number, j: number) => boolean, number][] = [
    [() => false, CORAL],
    [() => true, CORAL],
    [(i, j) => includes(motif, `${i}-${j}`), TEAL],
  ];
  forEach(samples, ([dyed, color], k) => {
    const x = (k - 1) * 0.62;
    const pot = place(group, new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), clay), x, 0.22, 0);
    pot.scale.y = 0.9;
    place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.08, 24), clay), x, 0.44, 0);
    if (k > 0) place(group, new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 24), glazeMat(color)), x, 0.485, 0);
    const board = sampleBoard(pbr, dyed, color);
    board.position.set(x, 0.25, -0.38);
    group.add(board);
  });
  return group;
}
