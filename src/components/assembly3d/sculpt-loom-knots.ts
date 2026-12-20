import * as THREE from "three";
import { flatMap, forEach, map, range } from "lodash-es";
import { arcRibbon, loopRibbon } from "./sculpt-badge-ribbons";
import { place } from "./sculpt-mirror-shelf";
import { makeBoard, makePeg } from "./sculpt-loom-pegs";
import { type LoomMaterials } from "./sculpt-loom-materials";
import { tie } from "./sculpt-loom-ropes";

const createTieSpot = (spot: THREE.Vector3) => spot.clone().setY(0.05);

/** Three pegs on a teak rail running front to back at x. */
function railPegs(materials: LoomMaterials, x: number) {
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.12, 0.05, 0.86), materials.darkTeak, x, 0.075, 0));
  const createSpot = (z: number) => new THREE.Vector3(x, 0.05, z);
  const spots = map([-0.28, 0, 0.28], createSpot);
  const addSpot = ({ x, z }: THREE.Vector3) => group.add(makePeg(materials, x, z, 0.1));
  forEach(spots, addSpot);
  const tieSpots = map(spots, createTieSpot);
  return { rail: group, tieSpots };
}

type Level = "low" | "high";

const lifted = (vector: THREE.Vector3, level: Level) => tie(vector, level).add(new THREE.Vector3(0, 0.05, 0));

/**
 * Step 5 · relative product: three rails. Red ropes of P run from the left rail to the middle one,
 * black ropes of Q from the middle to the right; where they meet a gold knot ties them, and one gold
 * rope spans straight across: ⟨x, z⟩ ∈ P | Q because some y has Pxy and Qyz.
 */
export function makeKnotRack(materials: LoomMaterials) {
  const { ribbonRed, ribbonBlack, gold, ribbonGold } = materials;
  const group = new THREE.Group();
  group.add(makeBoard(materials, 1.3, 1.0));
  const createPegRail = (x: number) => railPegs(materials, x);
  const [left, mid, right] = map([-0.48, 0, 0.48], createPegRail);
  group.add(left.rail, mid.rail, right.rail);
  const redRopes: [number, number][] = [
    [0, 1],
    [2, 1],
    [1, 2],
  ];
  const blackRopes: [number, number][] = [
    [1, 0],
    [2, 2],
  ];
  const stretchRedRope = ([index, innerIndex]: [number, number]) =>
    arcRibbon(lifted(left.tieSpots[index], "low"), lifted(mid.tieSpots[innerIndex], "low"), ribbonRed, 0.12, 0.03);
  group.add(...map(redRopes, stretchRedRope));
  const stretchBlackRope = ([index, rightIndex]: [number, number]) =>
    arcRibbon(lifted(mid.tieSpots[index], "high"), lifted(right.tieSpots[rightIndex], "high"), ribbonBlack, 0.12, 0.03);
  group.add(...map(blackRopes, stretchBlackRope));
  const placeMiddleIndex = (middleIndex: number) =>
    place(new THREE.SphereGeometry(0.05, 14, 10), gold, mid.tieSpots[middleIndex].x, 0.37, mid.tieSpots[middleIndex].z);
  group.add(...map([1, 2], placeMiddleIndex));
  const joins: [number, number][] = [
    [0, 0],
    [2, 0],
    [1, 2],
  ];
  const stretchGoldJoin = ([index, rightIndex]: [number, number]) =>
    arcRibbon(
      lifted(left.tieSpots[index], "high").setY(0.45),
      lifted(right.tieSpots[rightIndex], "high").setY(0.45),
      ribbonGold,
      0.34,
      0.08
    );
  group.add(...map(joins, stretchGoldJoin));
  return group;
}

const createBand = (material: THREE.MeshPhysicalMaterial, index: number) => {
  const band = place(
    new THREE.CylinderGeometry(0.1 + index * 0.012, 0.1 + index * 0.012, 0.3 - index * 0.07, 24),
    material,
    -0.36 + index * 0.36,
    0.5,
    -0.26
  );
  band.rotation.z = Math.PI / 2;
  return band;
};
const createPeg = (index: number) => new THREE.Vector3(-0.54 + index * 0.36, 0, 0.2);

/**
 * Step 6 · transitive closure: a cloth beam wound with three bands (R, R², R³) and, in front, four pegs
 * in a row: red P steps from each to the next, gold shortcuts skip one or two, and teal
 * rings on every peg add Id_A for R*.
 */
export function makeClosureBeam(materials: LoomMaterials) {
  const { darkTeak, teak, ribbonRed, ribbonGold, ribbonCoral, ribbonTeal } = materials;
  const group = new THREE.Group();
  group.add(makeBoard(materials, 1.5, 0.95));
  const placeBeamPost = (x: number) => {
    group.add(place(new THREE.BoxGeometry(0.08, 0.5, 0.1), darkTeak, x, 0.3, -0.26));
  };
  forEach([-0.62, 0.62], placeBeamPost);
  const roller = place(new THREE.CylinderGeometry(0.075, 0.075, 1.3, 20), teak, 0, 0.5, -0.26);
  roller.rotation.z = Math.PI / 2;
  group.add(roller);
  const bands = [ribbonRed, ribbonGold, ribbonCoral];
  group.add(...map(bands, createBand));
  const pegs = map(range(4), createPeg);
  const addPeg = ({ x, z }: THREE.Vector3) => group.add(makePeg(materials, x, z));
  forEach(pegs, addPeg);
  const hop = (index: number, innerIndex: number, material: THREE.Material, lift: number) =>
    arcRibbon(tie(pegs[index], "low"), tie(pegs[innerIndex], "low"), material, lift, 0.04);
  const createRedHop = (index: number) => hop(index, index + 1, ribbonRed, 0.12);
  group.add(...map(range(3), createRedHop));
  group.add(hop(0, 2, ribbonGold, 0.3), hop(1, 3, ribbonGold, 0.3), hop(0, 3, ribbonGold, 0.5));
  const createPegLoop = (peg: THREE.Vector3) => [
    loopRibbon(tie(peg, "high"), new THREE.Vector3(0, 0, 1), ribbonTeal, 0.1),
  ];
  group.add(...flatMap(pegs, createPegLoop));
  return group;
}
