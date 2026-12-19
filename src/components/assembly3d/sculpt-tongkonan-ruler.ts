import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card } from "./sculpt-begibung-mats";
import { floorSqrt2 } from "@/components/formats/labs/rln-math";
import { TAG, type TongkonanMats } from "./sculpt-tongkonan-mats";

/** The measuring panel has side S (one unit); the ruler is marked every 1/D and reaches REACH units. */
const S = 0.8;
const D = 10;
const REACH = 1.6;
const TOP = 0.32;
const DIR = new THREE.Vector3(1, 0, -1).normalize();
const ACROSS = new THREE.Vector3(1, 0, 1).normalize();
const START = new THREE.Vector3(-S / 2, 0, S / 2);
const along = (t: number, off: number, y: number) => START.clone().addScaledVector(DIR, t * S).addScaledVector(ACROSS, off).setY(y);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const reduced = (k: number) => `${k / gcd(k, D)}/${D / gcd(k, D)}`;

/** A bar from a to b. */
function bar(a: THREE.Vector3, b: THREE.Vector3, w: number, mat: THREE.Material) {
  const mesh = place(new THREE.BoxGeometry(w, w, a.distanceTo(b)), mat, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  mesh.lookAt(b);
  return mesh;
}

/**
 * Step 6 · Ambe Tandi's measuring bench: a carved panel of side 1 on a trestle, a bamboo batten laid on its
 * diagonal (length √2), and a bamboo ruler beside it marked in tenths. The batten ends between 14/10 = 7/5 and
 * 15/10 = 3/2, which carry red marks and plates: 7² = 49 < 50 = 2·5², 3² = 9 > 8 = 2·2². Origin on the yard under
 * the panel's centre.
 */
export function makeMeasure(mats: TongkonanMats) {
  const { darkTeak, carvedA, bamboo, hot, ink } = mats;
  const group = new THREE.Group();
  forEach([-0.26, 0.26], (dz) => group.add(place(new THREE.BoxGeometry(0.75, TOP - 0.03, 0.05), darkTeak, 0, (TOP - 0.03) / 2, dz)));
  group.add(place(new THREE.BoxGeometry(S, 0.04, S), carvedA, 0, TOP - 0.01, 0));
  const batten = place(new THREE.CylinderGeometry(0.018, 0.018, Math.SQRT2 * S, 12), bamboo, 0, 0, 0);
  batten.position.copy(along(Math.SQRT2 / 2, 0, TOP + 0.03));
  batten.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIR);
  const strip = bar(along(0, 0.09, TOP + 0.016), along(REACH, 0.09, TOP + 0.016), 0.06, bamboo);
  strip.scale.set(1, 0.25, 1);
  const a = floorSqrt2(D);
  const ticks = map(range(0, REACH * D + 1), (k) => {
    const isBracketing = k === a || k === a + 1;
    const tickEnd = k % 5 === 0 ? 0.13 : 0.1;
    const tickWidth = isBracketing ? 0.012 : 0.007;
    return bar(along(k / D, 0.06, TOP + 0.026), along(k / D, tickEnd, TOP + 0.026), tickWidth, isBracketing ? hot : ink);
  });
  const plates = map([a, a + 1], (k, i) => {
    const plate = card(reduced(k), "#f4e6c4", "#8a1f16", TAG.w, TAG.h);
    plate.position.copy(along(k / D + (i === 0 ? -0.2 : 0.2), 0.3, TOP + 0.1));
    return plate;
  });
  group.add(batten, strip, ...ticks, ...plates);
  return group;
}
