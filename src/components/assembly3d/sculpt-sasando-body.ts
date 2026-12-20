import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { addAll } from "@/lib/three-add";
import { BELOW, TUBE, TUNINGS, Y, around, rod, stringAngle, type SasandoMaterials } from "./sculpt-sasando-materials";

type Side = 1 | -1;

const STRING_RADIUS = TUBE.radius + 0.02;
const TOP = TUBE.y1 - 0.08;
const FOOT = TUBE.y0 + 0.12;

/**
 * Step 1 · the bamboo tube on its turned stand, with two nodes and a ring of tuning pegs at the top: the frame on
 * which every tuning f(0), f(1), f(2), … will hang, one string per turn n. Origin on the yard under the tube.
 */
export function makeTube(materials: SasandoMaterials) {
  const { darkTeak, bamboo, node } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.17, 0.21, TUBE.y0, 24), darkTeak, 0, TUBE.y0 / 2, 0));
  group.add(
    place(
      new THREE.CylinderGeometry(TUBE.radius, TUBE.radius, TUBE.y1 - TUBE.y0, 24),
      bamboo,
      0,
      (TUBE.y0 + TUBE.y1) / 2,
      0
    )
  );
  const createNode = (y: number) =>
    place(new THREE.TorusGeometry(TUBE.radius + 0.004, 0.011, 8, 28), node, 0, y, 0).rotateX(Math.PI / 2);
  const nodes = map([0.55, 1.15], createNode);
  const createPeg = (side: Side) => {
    const createTuningPeg = (tuningIndex: number) => {
      const angle = stringAngle(tuningIndex, side);
      const mesh = place(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 8), darkTeak, 0, 0, 0);
      mesh.position.copy(around(angle, TUBE.radius + 0.035, TOP));
      mesh.rotation.set(Math.PI / 2, angle, 0, "YXZ");
      return mesh;
    };
    return map(range(TUNINGS), createTuningPeg);
  };
  const pegs = flatMap([-1, 1] as const, createPeg);
  return addAll(group, ...nodes, ...pegs);
}

/**
 * Step 2 · twelve strings round the front of the tube, and on the six left strings Bapa Lodo's bridges (senda) at
 * the heights of his tunings 1; 1,4; 1,41; 1,414; 1,4142; 1,41421: after the first jump they crowd together.
 */
export function makeStrings(materials: SasandoMaterials) {
  const { string, below, teak } = materials;
  const createString = (side: Side) => {
    const stretchTuningString = (tuningIndex: number) => {
      const angle = stringAngle(tuningIndex, side);
      return rod(around(angle, STRING_RADIUS, FOOT), around(angle, STRING_RADIUS, TOP), 0.004, string);
    };
    return map(range(TUNINGS), stretchTuningString);
  };
  const strings = flatMap([-1, 1] as const, createString);
  const createBridge = (tuningIndex: number) => {
    const angle = stringAngle(tuningIndex, -1);
    const mesh = place(new THREE.BoxGeometry(0.035, 0.03, 0.03), below, 0, 0, 0);
    mesh.position.copy(around(angle, TUBE.radius + 0.014, Y(BELOW[tuningIndex])));
    mesh.rotation.y = angle;
    return mesh;
  };
  const bridges = map(range(TUNINGS), createBridge);
  const createSideFeet = (side: Side) => {
    const createStringFoot = (tuningIndex: number) => {
      const mesh = place(new THREE.BoxGeometry(0.028, 0.02, 0.022), teak, 0, 0, 0);
      mesh.position.copy(around(stringAngle(tuningIndex, side), TUBE.radius + 0.012, FOOT + 0.02));
      mesh.rotation.y = stringAngle(tuningIndex, side);
      return mesh;
    };
    return map(range(TUNINGS), createStringFoot);
  };
  const feet = flatMap([-1, 1] as const, createSideFeet);
  return addAll(new THREE.Group(), ...strings, ...bridges, ...feet);
}

/**
 * Step 3 · the ε ring: a translucent gold band round the tube, as tall as ε = 1/10 on the tuning scale, slid over
 * the bridges so that every tuning after turn ℓ = 0 sits inside it. Its brass rims mark the band's edges.
 */
export function makeRing(materials: SasandoMaterials) {
  // ε = 1/10: the band is as tall as a tenth of a tuning step, Y(1,5) − Y(1,4).
  const { band: bandMaterial, gold } = materials;
  const low = Y(BELOW[1]) - 0.02;
  const high = low + (Y(1.5) - Y(1.4));
  const band = place(
    new THREE.CylinderGeometry(TUBE.radius + 0.05, TUBE.radius + 0.05, high - low, 32, 1, true),
    bandMaterial,
    0,
    (low + high) / 2,
    0
  );
  const createRim = (y: number) =>
    place(new THREE.TorusGeometry(TUBE.radius + 0.05, 0.008, 6, 36), gold, 0, y, 0).rotateX(Math.PI / 2);
  const rims = map([low, high], createRim);
  return addAll(new THREE.Group(), band, ...rims);
}
