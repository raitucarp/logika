import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import { ribbonAlong } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { makeBakulMesh, makeMillBoard, makeSackMesh, type MillMats } from "./sculpt-mill-mats";

const ROW_X = (i: number) => -0.45 + i * 0.3;

/** Step 3 · the daerah kawan: five empty bakul in a row on an ulin board, every possible value waiting. */
export function makeBakulRow(mats: MillMats) {
  const group = new THREE.Group();
  group.add(makeMillBoard(mats, 1.45, 0.55));
  group.add(...times(5, (i) => makeBakulMesh(mats, -0.6 + i * 0.3, 0, false)));
  return group;
}

/** A bamboo chute from a sack's spot on the loft to the mouth of a bakul. */
const chute = ({ bamboo }: MillMats, from: THREE.Vector3, to: THREE.Vector3, mat: THREE.Material = bamboo) => {
  const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3(0, 0.05, 0));
  return ribbonAlong(new THREE.CatmullRomCurve3([from, mid, to]), mat, 0.022);
};

/**
 * Step 4 · exactly one value per argument: four sacks on a back shelf, each with one bamboo chute into a bakul
 * (u, m → l; d → k; p → t). Two chutes may end in the same bakul; a forked chute (one sack to two bakul) lies broken in coral beside it.
 */
export function makeChuteFrame(mats: MillMats) {
  const { teak, darkTeak, ghost } = mats;
  const group = new THREE.Group();
  group.add(makeMillBoard(mats, 1.3, 1.0));
  group.add(place(new THREE.BoxGeometry(1.2, 0.04, 0.24), teak, 0, 0.5, -0.32));
  forEach([-0.55, 0.55], (x) => group.add(place(new THREE.BoxGeometry(0.05, 0.46, 0.05), darkTeak, x, 0.27, -0.32)));
  const sacks = times(4, (i) => new THREE.Vector3(-0.42 + i * 0.28, 0.5, -0.32));
  group.add(...map(sacks, ({ x, z, y }) => makeSackMesh(mats, x, z, y, 0.8)));
  const bakul = times(3, (i) => new THREE.Vector3(ROW_X(i) + 0.15, 0.05, 0.3));
  group.add(...map(bakul, ({ x, z }) => makeBakulMesh(mats, x, z, true)));
  const mouth = (p: THREE.Vector3) => p.clone().add(new THREE.Vector3(0, 0.2, -0.04));
  const lip = (p: THREE.Vector3) => p.clone().add(new THREE.Vector3(0, -0.02, 0.1));
  forEach([[0, 1], [1, 1], [2, 0], [3, 2]], ([s, b]) => group.add(chute(mats, lip(sacks[s]), mouth(bakul[b]))));
  const fork = new THREE.Vector3(0.62, 0.3, 0.05);
  group.add(chute(mats, fork, new THREE.Vector3(0.5, 0.08, 0.4), ghost), chute(mats, fork, new THREE.Vector3(0.75, 0.08, 0.4), ghost));
  return group;
}

/**
 * Step 5 · the daerah hasil: three filled bakul inside a gold rope loop, two empty bakul outside it.
 * ran(f) is the part of the daerah kawan that some sack really reaches.
 */
export function makeRangeRope(mats: MillMats) {
  const { ribbonGold, bamboo } = mats;
  const group = new THREE.Group();
  group.add(makeMillBoard(mats, 1.6, 0.7));
  group.add(...times(5, (i) => makeBakulMesh(mats, -0.64 + i * 0.32, 0, i > 0 && i < 4)));
  const loop = new THREE.CatmullRomCurve3(
    map([[-0.48, -0.2], [0, -0.26], [0.48, -0.2], [0.48, 0.2], [0, 0.26], [-0.48, 0.2]], ([x, z]) => new THREE.Vector3(x, 0.08, z)),
    true
  );
  group.add(new THREE.Mesh(new THREE.TubeGeometry(loop, 80, 0.016, 8, true), ribbonGold));
  forEach([-0.48, 0.48], (x) => group.add(place(new THREE.CylinderGeometry(0.02, 0.025, 0.2, 8), bamboo, x, 0.15, 0.2)));
  return group;
}
