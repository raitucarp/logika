import * as THREE from "three";
import { forEach, map, range, zip } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-mats";
import { PITCH, SIDE, ZIG_ORDER, panAt, type SaltMats } from "./sculpt-salt-mats";

const ROPE_Y = 0.12;

/** The wooden wind pump of the salt farmers: a bamboo trestle, four cloth sails, a trough to the channel. */
export function makeWindmill(mats: SaltMats) {
  const { bamboo, darkTeak, teak, sail, iron } = mats;
  const group = new THREE.Group();
  forEach([[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]], ([x, z]) => {
    group.add(rod(bamboo, new THREE.Vector3(x * 1.6, 0, z * 1.6), new THREE.Vector3(x * 0.4, 0.62, z * 0.4), 0.012));
  });
  group.add(place(new THREE.BoxGeometry(0.1, 0.06, 0.1), darkTeak, 0, 0.64, 0));
  const hub = new THREE.Group();
  hub.position.set(0, 0.66, 0.08);
  forEach(range(4), (i) => {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2 + 0.3;
    arm.add(place(new THREE.BoxGeometry(0.012, 0.36, 0.012), teak, 0, 0.18, 0));
    arm.add(place(new THREE.BoxGeometry(0.09, 0.26, 0.004), sail, 0.05, 0.22, 0));
    hub.add(arm);
  });
  hub.add(place(new THREE.SphereGeometry(0.025, 10, 8), iron, 0, 0, 0));
  group.add(hub);
  group.add(place(new THREE.BoxGeometry(0.06, 0.04, 0.3), teak, 0.1, 0.05, 0.18));
  return group;
}

/** The garu: a long-handled wooden rake with a toothed head, for pushing the salt crust into heaps. */
export function makeGaru(mats: SaltMats) {
  const { teak, darkTeak } = mats;
  const group = new THREE.Group();
  group.add(rod(teak, new THREE.Vector3(0, 0.03, 0), new THREE.Vector3(0.55, 0.32, 0), 0.012));
  group.add(place(new THREE.BoxGeometry(0.03, 0.04, 0.24), darkTeak, 0, 0.03, 0));
  forEach(range(7), (i) => group.add(place(new THREE.BoxGeometry(0.008, 0.035, 0.008), darkTeak, -0.008, 0.0, -0.105 + i * 0.035)));
  return group;
}

/** A taut rope through points, on short bamboo pegs at each corner. */
function ropeThrough(mats: SaltMats, rope: THREE.Material, points: THREE.Vector3[]) {
  const group = new THREE.Group();
  forEach(zip(points, points.slice(1)), ([a, b]) => {
    if (a && b) group.add(rod(rope, a, b, 0.012));
  });
  forEach(points, ({ x, z }) => group.add(place(new THREE.CylinderGeometry(0.01, 0.01, ROPE_Y + 0.03, 6), mats.bamboo, x, (ROPE_Y + 0.03) / 2, z)));
  return group;
}

const lifted = (n: number, m: number) => panAt(n, m).setY(ROPE_Y);

/**
 * Step 3 · Mas Hasan's rope, row by row: a red rope along row 0, past the last stake and out of the field,
 * ending in an arrow. Rows 1 … 4 get no rope at all: row 0 never ends.
 */
export function makeRowRope(mats: SaltMats) {
  const { ropeRed } = mats;
  const points = [...map(range(SIDE), (m) => lifted(0, m)), lifted(0, SIDE + 1.2)];
  const group = ropeThrough(mats, ropeRed, points);
  const end = points[points.length - 1];
  const tip = place(new THREE.ConeGeometry(0.05, 0.14, 12), ropeRed, end.x + 0.06, ROPE_Y, end.z);
  tip.rotation.z = -Math.PI / 2;
  group.add(tip);
  return group;
}

/** Step 4 · Pak Rasyid's zig-zag: a gold cord along the short slanting lines through all fifteen pans, the garu resting behind ⟨4, 0⟩. */
export function makeZigzagCord(mats: SaltMats) {
  const group = ropeThrough(mats, mats.ropeGold, map(ZIG_ORDER, ({ n, m }) => lifted(n, m)));
  const garu = makeGaru(mats);
  garu.position.copy(panAt(SIDE - 1, 0)).add(new THREE.Vector3(0, 0.01, -PITCH * 0.6));
  garu.rotation.y = -0.6;
  group.add(garu);
  return group;
}
