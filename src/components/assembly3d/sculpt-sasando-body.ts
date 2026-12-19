import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { addAll } from "@/lib/three-add";
import { BELOW, TUBE, TUNINGS, Y, around, rod, stringAngle, type SasandoMats } from "./sculpt-sasando-mats";

const STRING_R = TUBE.r + 0.02;
const TOP = TUBE.y1 - 0.08;
const FOOT = TUBE.y0 + 0.12;

/**
 * Step 1 · the bamboo tube on its turned stand, with two nodes and a ring of tuning pegs at the top: the frame on
 * which every tuning f(0), f(1), f(2), … will hang, one string per turn n. Origin on the yard under the tube.
 */
export function makeTube(mats: SasandoMats) {
  const { darkTeak, bamboo, node } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.17, 0.21, TUBE.y0, 24), darkTeak, 0, TUBE.y0 / 2, 0));
  group.add(place(new THREE.CylinderGeometry(TUBE.r, TUBE.r, TUBE.y1 - TUBE.y0, 24), bamboo, 0, (TUBE.y0 + TUBE.y1) / 2, 0));
  const nodes = map([0.55, 1.15], (y) => place(new THREE.TorusGeometry(TUBE.r + 0.004, 0.011, 8, 28), node, 0, y, 0).rotateX(Math.PI / 2));
  const pegs = flatMap([-1, 1] as const, (side) => map(range(TUNINGS), (n) => {
    const angle = stringAngle(n, side);
    const p = place(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 8), darkTeak, 0, 0, 0);
    p.position.copy(around(angle, TUBE.r + 0.035, TOP));
    p.rotation.set(Math.PI / 2, angle, 0, "YXZ");
    return p;
  }));
  return addAll(group, ...nodes, ...pegs);
}

/**
 * Step 2 · twelve strings round the front of the tube, and on the six left strings Bapa Lodo's bridges (senda) at
 * the heights of his tunings 1; 1,4; 1,41; 1,414; 1,4142; 1,41421: after the first jump they crowd together.
 */
export function makeStrings(mats: SasandoMats) {
  const { string, below, teak } = mats;
  const strings = flatMap([-1, 1] as const, (side) => map(range(TUNINGS), (n) => {
    const angle = stringAngle(n, side);
    return rod(around(angle, STRING_R, FOOT), around(angle, STRING_R, TOP), 0.004, string);
  }));
  const bridges = map(range(TUNINGS), (n) => {
    const angle = stringAngle(n, -1);
    const b = place(new THREE.BoxGeometry(0.035, 0.03, 0.03), below, 0, 0, 0);
    b.position.copy(around(angle, TUBE.r + 0.014, Y(BELOW[n])));
    b.rotation.y = angle;
    return b;
  });
  const feet = flatMap([-1, 1] as const, (side) => map(range(TUNINGS), (n) => {
    const b = place(new THREE.BoxGeometry(0.028, 0.02, 0.022), teak, 0, 0, 0);
    b.position.copy(around(stringAngle(n, side), TUBE.r + 0.012, FOOT + 0.02));
    b.rotation.y = stringAngle(n, side);
    return b;
  }));
  return addAll(new THREE.Group(), ...strings, ...bridges, ...feet);
}

/**
 * Step 3 · the ε ring: a translucent gold band round the tube, as tall as ε = 1/10 on the tuning scale, slid over
 * the bridges so that every tuning after turn ℓ = 0 sits inside it. Its brass rims mark the band's edges.
 */
export function makeRing(mats: SasandoMats) {
  // ε = 1/10: the band is as tall as a tenth of a tuning step, Y(1,5) − Y(1,4).
  const { band: bandMat, gold } = mats;
  const lo = Y(BELOW[1]) - 0.02;
  const hi = lo + (Y(1.5) - Y(1.4));
  const band = place(new THREE.CylinderGeometry(TUBE.r + 0.05, TUBE.r + 0.05, hi - lo, 32, 1, true), bandMat, 0, (lo + hi) / 2, 0);
  const rims = map([lo, hi], (y) => place(new THREE.TorusGeometry(TUBE.r + 0.05, 0.008, 6, 36), gold, 0, y, 0).rotateX(Math.PI / 2));
  return addAll(new THREE.Group(), band, ...rims);
}
