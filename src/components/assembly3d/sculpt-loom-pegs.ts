import * as THREE from "three";
import { forEach, fromPairs, map } from "lodash-es";
import { arcRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { ropes, tie } from "./sculpt-loom-ropes";
import type { LoomMaterials } from "./sculpt-loom-materials";

/** A teak peg with a brass cap standing on (x, z) of a board whose top is at `base`. */
export function makePeg(
  materials: LoomMaterials,
  x: number,
  z: number,
  base = 0.05,
  capMaterial: THREE.Material = materials.gold
) {
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.03, 0.038, 0.34, 12), materials.darkTeak, x, base + 0.17, z));
  group.add(place(new THREE.SphereGeometry(0.045, 14, 10), capMaterial, x, base + 0.36, z));
  return group;
}

/** A flat teak board, its top at y = 0.05. */
export const makeBoard = ({ teak }: LoomMaterials, width: number, depth: number, isRound = false) =>
  isRound
    ? place(new THREE.CylinderGeometry(width / 2, width / 2, 0.05, 40), teak, 0, 0.025, 0)
    : place(new THREE.BoxGeometry(width, 0.05, depth), teak, 0, 0.025, 0);

const createSquarePeg = ([id, x, z]: [string, number, number]): [string, THREE.Vector3] => [
  id,
  new THREE.Vector3(x, 0, z),
];

/** Four pegs a, b, c, d on the corners of a square (a back-left, then clockwise seen from above). */
export function squarePegs(half: number): Record<string, THREE.Vector3> {
  const spots: [string, number, number][] = [
    ["a", -half, -half],
    ["b", half, -half],
    ["c", half, half],
    ["d", -half, half],
  ];
  return fromPairs(map(spots, createSquarePeg));
}

/** A thread spool lying on its side: a coloured body between two teak flanges. */
export function makeSpool(materials: LoomMaterials, material: THREE.Material, x: number, z: number) {
  const group = new THREE.Group();
  const body = place(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 18), material, 0, 0, 0);
  group.add(body);
  const placeSpoolFlange = (y: number) =>
    group.add(place(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 18), materials.darkTeak, 0, y, 0));
  forEach([-0.09, 0.09], placeSpoolFlange);
  group.rotation.z = Math.PI / 2;
  group.position.set(x, 0.15, z);
  return group;
}

/** Step 1 · two relations on one set: a board of four pegs, P in red (low) and Q in black (high). */
export function makePegBoard(materials: LoomMaterials) {
  const { ribbonRed, ribbonBlack } = materials;
  const group = new THREE.Group();
  group.add(makeBoard(materials, 1.25, 0.95));
  const spots = squarePegs(0.3);
  const addSpot = ({ x, z }: THREE.Vector3) => group.add(makePeg(materials, x, z));
  forEach(Object.values(spots), addSpot);
  group.add(
    ...ropes(
      spots,
      [
        ["a", "b"],
        ["b", "c"],
        ["c", "d"],
      ],
      ribbonRed,
      "low"
    )
  );
  group.add(
    ...ropes(
      spots,
      [
        ["b", "a"],
        ["d", "b"],
      ],
      ribbonBlack,
      "high",
      0.28
    )
  );
  group.add(makeSpool(materials, ribbonRed, 0.5, 0.36), makeSpool(materials, ribbonBlack, 0.5, -0.36));
  return group;
}

/** Step 2 · converse: a turntable whose red ropes all point back, with the old direction as gold ghosts. */
export function makeTurntable(materials: LoomMaterials) {
  const { darkTeak, ribbonRed, ribbonGhost, gold } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.66, 0.7, 0.04, 40), darkTeak, 0, 0.02, 0));
  const top = makeBoard(materials, 1.16, 0, true);
  top.position.y = 0.065;
  group.add(top);
  const lifted = squarePegs(0.27);
  const placeLiftedPeg = ({ x, z }: THREE.Vector3) => group.add(makePeg(materials, x, z, 0.09));
  forEach(Object.values(lifted), placeLiftedPeg);
  const raise = (vector: THREE.Vector3) => vector.clone().add(new THREE.Vector3(0, 0.04, 0));
  const pairs: [string, string][] = [
    ["a", "b"],
    ["b", "c"],
    ["c", "d"],
  ];
  const createReversedRope = ([x, y]: [string, string]) =>
    arcRibbon(raise(tie(lifted[y], "low")), raise(tie(lifted[x], "low")), ribbonRed, 0.2, 0.06);
  group.add(...map(pairs, createReversedRope));
  const createGhostRope = ([x, y]: [string, string]) =>
    arcRibbon(raise(tie(lifted[x], "high")), raise(tie(lifted[y], "high")), ribbonGhost, 0.24, 0.06);
  group.add(...map(pairs, createGhostRope));
  const arc = place(new THREE.TorusGeometry(0.62, 0.018, 8, 40, Math.PI * 0.8), gold, 0, 0.1, 0);
  arc.rotation.x = Math.PI / 2;
  group.add(arc);
  return group;
}
