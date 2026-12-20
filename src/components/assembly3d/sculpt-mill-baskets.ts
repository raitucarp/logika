import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import { ribbonAlong } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { makeBakulMesh, makeMillBoard, makeSackMesh, type MillMaterials } from "./sculpt-mill-materials";

const ROW_X = (index: number) => -0.45 + index * 0.3;

/** Step 3 · the daerah kawan: five empty bakul in a row on an ulin board, every possible value waiting. */
export function makeBakulRow(materials: MillMaterials) {
  const group = new THREE.Group();
  group.add(makeMillBoard(materials, 1.45, 0.55));
  const createEmptyBakul = (index: number) => makeBakulMesh(materials, -0.6 + index * 0.3, 0, false);
  group.add(...times(5, createEmptyBakul));
  return group;
}

/** A bamboo chute from a sack's spot on the loft to the mouth of a bakul. */
const chute = (
  { bamboo }: MillMaterials,
  from: THREE.Vector3,
  to: THREE.Vector3,
  material: THREE.Material = bamboo
) => {
  const mid = from
    .clone()
    .lerp(to, 0.5)
    .add(new THREE.Vector3(0, 0.05, 0));
  return ribbonAlong(new THREE.CatmullRomCurve3([from, mid, to]), material, 0.022);
};

const createSack = (index: number) => new THREE.Vector3(-0.42 + index * 0.28, 0.5, -0.32);
const toBakulPoint = (index: number) => new THREE.Vector3(ROW_X(index) + 0.15, 0.05, 0.3);

/**
 * Step 4 · exactly one value per argument: four sacks on a back shelf, each with one bamboo chute into a bakul
 * (u, m → l; d → k; p → t). Two chutes may end in the same bakul; a forked chute (one sack to two bakul) lies broken in coral beside it.
 */
export function makeChuteFrame(materials: MillMaterials) {
  const { teak, darkTeak, ghost } = materials;
  const group = new THREE.Group();
  group.add(makeMillBoard(materials, 1.3, 1.0));
  group.add(place(new THREE.BoxGeometry(1.2, 0.04, 0.24), teak, 0, 0.5, -0.32));
  const placeShelfPost = (x: number) =>
    group.add(place(new THREE.BoxGeometry(0.05, 0.46, 0.05), darkTeak, x, 0.27, -0.32));
  forEach([-0.55, 0.55], placeShelfPost);
  const sacks = times(4, createSack);
  const createShelfSack = ({ x, z, y }: THREE.Vector3) => makeSackMesh(materials, x, z, y, 0.8);
  group.add(...map(sacks, createShelfSack));
  const bakul = times(3, toBakulPoint);
  const createFilledBakul = ({ x, z }: THREE.Vector3) => makeBakulMesh(materials, x, z, true);
  group.add(...map(bakul, createFilledBakul));
  const mouth = (vector: THREE.Vector3) => vector.clone().add(new THREE.Vector3(0, 0.2, -0.04));
  const lip = (vector: THREE.Vector3) => vector.clone().add(new THREE.Vector3(0, -0.02, 0.1));
  const addBambooChute = ([sackIndex, bakulIndex]: number[]) =>
    group.add(chute(materials, lip(sacks[sackIndex]), mouth(bakul[bakulIndex])));
  forEach(
    [
      [0, 1],
      [1, 1],
      [2, 0],
      [3, 2],
    ],
    addBambooChute
  );
  const fork = new THREE.Vector3(0.62, 0.3, 0.05);
  group.add(
    chute(materials, fork, new THREE.Vector3(0.5, 0.08, 0.4), ghost),
    chute(materials, fork, new THREE.Vector3(0.75, 0.08, 0.4), ghost)
  );
  return group;
}

const toRopePoint = ([x, z]: number[]) => new THREE.Vector3(x, 0.08, z);

/**
 * Step 5 · the daerah hasil: three filled bakul inside a gold rope loop, two empty bakul outside it.
 * ran(f) is the part of the daerah kawan that some sack really reaches.
 */
export function makeRangeRope(materials: MillMaterials) {
  const { ribbonGold, bamboo } = materials;
  const group = new THREE.Group();
  group.add(makeMillBoard(materials, 1.6, 0.7));
  const createRangeBakul = (index: number) => makeBakulMesh(materials, -0.64 + index * 0.32, 0, index > 0 && index < 4);
  group.add(...times(5, createRangeBakul));
  const loop = new THREE.CatmullRomCurve3(
    map(
      [
        [-0.48, -0.2],
        [0, -0.26],
        [0.48, -0.2],
        [0.48, 0.2],
        [0, 0.26],
        [-0.48, 0.2],
      ],
      toRopePoint
    ),
    true
  );
  group.add(new THREE.Mesh(new THREE.TubeGeometry(loop, 80, 0.016, 8, true), ribbonGold));
  const placeRopeStake = (x: number) =>
    group.add(place(new THREE.CylinderGeometry(0.02, 0.025, 0.2, 8), bamboo, x, 0.15, 0.2));
  forEach([-0.48, 0.48], placeRopeStake);
  return group;
}
