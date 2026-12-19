import * as THREE from "three";
import { filter, forEach, map } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { BOAT_AT, HULLS, LANTERN_Y, TOWER_AT, VALUES, rod, type SuarMats } from "./sculpt-suar-mats";

/** One perahu: a hull with pointed ends, a mast, and at its top a lantern behind coloured glass. */
function boat(mats: SuarMats, hullColor: number, glass: THREE.Material) {
  const { teak, darkTeak, iron } = mats;
  const group = new THREE.Group();
  const hull = new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.7 });
  group.add(place(new THREE.BoxGeometry(0.42, 0.08, 0.15), hull, 0, 0.04, 0));
  forEach([-1, 1], (side) => {
    const bow = place(new THREE.ConeGeometry(0.075, 0.14, 4), hull, side * 0.27, 0.05, 0);
    bow.rotation.z = (-side * Math.PI) / 2;
    group.add(bow);
  });
  group.add(place(new THREE.BoxGeometry(0.3, 0.02, 0.11), teak, 0, 0.09, 0));
  group.add(rod(darkTeak, new THREE.Vector3(0, 0.08, 0), new THREE.Vector3(0, LANTERN_Y - 0.03, 0), 0.01));
  group.add(place(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 12), glass, 0, LANTERN_Y, 0));
  group.add(place(new THREE.ConeGeometry(0.045, 0.04, 12), iron, 0, LANTERN_Y + 0.055, 0));
  return group;
}

/** Turn a boat so it lies across the line of sight to the lighthouse. */
const faceTower = ({ rotation }: THREE.Group, { y, x }: THREE.Vector2) => {
  rotation.y = -Math.atan2(y - TOWER_AT.y, x - TOWER_AT.x) + Math.PI / 2;
};

/**
 * Step 2 · the signals of A: five boats on an arc in front of the island, their lanterns behind
 * white, red, green, yellow and orange glass. Each colour is one signal.
 */
export function makeSuarBoats(mats: SuarMats) {
  const { glasses } = mats;
  const group = new THREE.Group();
  forEach(BOAT_AT, (at, i) => {
    const b = boat(mats, HULLS[i % HULLS.length], glasses[i % glasses.length]);
    b.position.set(at.x, 0, at.y);
    faceTower(b, at);
    group.add(b);
  });
  return group;
}

/** A buoy with an unlit lamp and a dark pennant. */
function darkBuoy(mats: SuarMats) {
  const { ribbonCoral, paint, iron, darkLamp } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.07, 0.1, 0.14, 16), ribbonCoral, 0, 0.07, 0));
  group.add(place(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16), paint, 0, 0.15, 0));
  group.add(rod(iron, new THREE.Vector3(0, 0.15, 0), new THREE.Vector3(0, 0.42, 0), 0.008));
  group.add(place(new THREE.SphereGeometry(0.045, 14, 10), darkLamp, 0, 0.44, 0));
  group.add(place(new THREE.BoxGeometry(0.1, 0.06, 0.006), darkLamp, 0.055, 0.34, 0));
  group.add(place(new THREE.TorusGeometry(0.06, 0.008, 6, 20), iron, 0, 0.44, 0));
  return group;
}

/**
 * Step 5 · the signals left in the dark: beside every boat whose page in the book is empty (yellow and
 * orange), a buoy with an unlit lamp. The lighthouse does not answer them: f(k)↑ and f(j)↑.
 */
export function makeDarkBuoys(mats: SuarMats) {
  const group = new THREE.Group();
  const dark = filter(map(VALUES, (v, i) => ({ v, at: BOAT_AT[i] })), { v: -1 });
  forEach(dark, ({ at }) => {
    const buoy = darkBuoy(mats);
    buoy.position.set(at.x * 1.18, 0, at.y + 0.3);
    group.add(buoy);
  });
  return group;
}
