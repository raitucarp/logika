import * as THREE from "three";
import { forEach, map, range, zip } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-mats";
import { PITCH, SIDE, ZIG_ORDER, panAt, type SaltMats } from "./sculpt-salt-mats";

const ROPE_Y = 0.12;

/** The wooden wind pump of the salt farmers: a bamboo trestle, four cloth sails, a trough to the channel. */
export function makeWindmill(mats: SaltMats) {
  const g = new THREE.Group();
  forEach([[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]], ([x, z]) => {
    g.add(rod(mats.bamboo, new THREE.Vector3(x * 1.6, 0, z * 1.6), new THREE.Vector3(x * 0.4, 0.62, z * 0.4), 0.012));
  });
  g.add(place(new THREE.BoxGeometry(0.1, 0.06, 0.1), mats.darkTeak, 0, 0.64, 0));
  const hub = new THREE.Group();
  hub.position.set(0, 0.66, 0.08);
  forEach(range(4), (i) => {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2 + 0.3;
    arm.add(place(new THREE.BoxGeometry(0.012, 0.36, 0.012), mats.teak, 0, 0.18, 0));
    arm.add(place(new THREE.BoxGeometry(0.09, 0.26, 0.004), mats.sail, 0.05, 0.22, 0));
    hub.add(arm);
  });
  hub.add(place(new THREE.SphereGeometry(0.025, 10, 8), mats.iron, 0, 0, 0));
  g.add(hub);
  g.add(place(new THREE.BoxGeometry(0.06, 0.04, 0.3), mats.teak, 0.1, 0.05, 0.18));
  return g;
}

/** The garu: a long-handled wooden rake with a toothed head, for pushing the salt crust into heaps. */
export function makeGaru(mats: SaltMats) {
  const g = new THREE.Group();
  g.add(rod(mats.teak, new THREE.Vector3(0, 0.03, 0), new THREE.Vector3(0.55, 0.32, 0), 0.012));
  g.add(place(new THREE.BoxGeometry(0.03, 0.04, 0.24), mats.darkTeak, 0, 0.03, 0));
  forEach(range(7), (i) => g.add(place(new THREE.BoxGeometry(0.008, 0.035, 0.008), mats.darkTeak, -0.008, 0.0, -0.105 + i * 0.035)));
  return g;
}

/** A taut rope through points, on short bamboo pegs at each corner. */
function ropeThrough(mats: SaltMats, rope: THREE.Material, points: THREE.Vector3[]) {
  const g = new THREE.Group();
  forEach(zip(points, points.slice(1)), ([a, b]) => {
    if (a && b) g.add(rod(rope, a, b, 0.012));
  });
  forEach(points, (p) => g.add(place(new THREE.CylinderGeometry(0.01, 0.01, ROPE_Y + 0.03, 6), mats.bamboo, p.x, (ROPE_Y + 0.03) / 2, p.z)));
  return g;
}

const lifted = (n: number, m: number) => panAt(n, m).setY(ROPE_Y);

/**
 * Step 3 · Mas Hasan's rope, row by row: a red rope along row 0, past the last stake and out of the field,
 * ending in an arrow. Rows 1 … 4 get no rope at all: row 0 never ends.
 */
export function makeRowRope(mats: SaltMats) {
  const points = [...map(range(SIDE), (m) => lifted(0, m)), lifted(0, SIDE + 1.2)];
  const g = ropeThrough(mats, mats.ropeRed, points);
  const end = points[points.length - 1];
  const tip = place(new THREE.ConeGeometry(0.05, 0.14, 12), mats.ropeRed, end.x + 0.06, ROPE_Y, end.z);
  tip.rotation.z = -Math.PI / 2;
  g.add(tip);
  return g;
}

/** Step 4 · Pak Rasyid's zig-zag: a gold cord along the short slanting lines through all fifteen pans, the garu resting behind ⟨4, 0⟩. */
export function makeZigzagCord(mats: SaltMats) {
  const g = ropeThrough(mats, mats.ropeGold, map(ZIG_ORDER, ({ n, m }) => lifted(n, m)));
  const garu = makeGaru(mats);
  garu.position.copy(panAt(SIDE - 1, 0)).add(new THREE.Vector3(0, 0.01, -PITCH * 0.6));
  garu.rotation.y = -0.6;
  g.add(garu);
  return g;
}
