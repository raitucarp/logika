import * as THREE from "three";
import { filter, flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { RUNNING_LIST, diagonalBits, inSet, patternOf } from "@/components/formats/labs/red-math";
import { AXIS_Y, COUNT, DECK_H, LOG_R, TILT, cannonX, muzzleOf, plate, type CannonMats } from "./sculpt-cannon-mats";

/** The set played on the cannons: the positive even numbers, so cannons 2, 4, 6 fire (pattern 010101…). */
const EVENS = filter(range(1, COUNT + 1), (n) => inSet({ kind: "evens" }, n));

/** Kak Ros's board: lamp spacing, and the board's size (six rows of the list plus the diagonal row). */
export const LAMP = 0.2;
export const BOARD_W = COUNT * LAMP + 0.42;
export const BOARD_H = (COUNT + 1) * LAMP + 0.26;
/** Centre of the lamp in row r (r = COUNT is the diagonal row) and place c, in the board's frame (front at z = 0). */
export const lampAt = (r: number, c: number) =>
  new THREE.Vector3(0.12 + (c - (COUNT - 1) / 2) * LAMP, BOARD_H - 0.2 - r * LAMP - (r === COUNT ? 0.06 : 0), 0.03);

/** Step 3 · Iman's set Z = {2, 4, 6, …}: a yellow ribbon tied round each cannon whose number is in Z. */
export function makeRibbons(mats: CannonMats) {
  const { ribbonGold } = mats;
  const group = new THREE.Group();
  forEach(EVENS, (n) => {
    const knot = new THREE.Group();
    knot.add(place(new THREE.TorusGeometry(LOG_R + 0.018, 0.02, 6, 20), ribbonGold, 0, 0, 0));
    knot.add(...map([-1, 1], (side) => {
      const tail = place(new THREE.BoxGeometry(0.03, 0.16, 0.006), ribbonGold, side * 0.03, -LOG_R - 0.08, 0.01);
      tail.rotation.z = side * 0.25;
      return tail;
    }));
    knot.rotation.x = TILT;
    knot.position.set(cannonX(n), DECK_H + AXIS_Y + Math.sin(TILT) * 0.12, -Math.cos(TILT) * 0.12);
    group.add(knot);
  });
  return group;
}

/** Step 4 · the volley f(Z) = 010101…: light, a rising plume of smoke and a ring of sound at the mouths of cannons 2, 4, 6. */
export function makeVolley(mats: CannonMats) {
  const { flame, smoke, ring: ringMat } = mats;
  const group = new THREE.Group();
  forEach(EVENS, (n) => {
    const m = muzzleOf(n).add(new THREE.Vector3(0, DECK_H, 0));
    group.add(place(new THREE.SphereGeometry(0.09, 16, 12), flame, m.x, m.y + 0.02, m.z - 0.06));
    group.add(...map(range(3), (j) => place(new THREE.SphereGeometry(0.07 + j * 0.035, 12, 10), smoke, m.x + (j - 1) * 0.04, m.y + 0.12 + j * 0.13, m.z - 0.1 - j * 0.06)));
    const ring = place(new THREE.TorusGeometry(0.2, 0.01, 6, 36), ringMat, m.x, m.y + 0.03, m.z - 0.12);
    ring.rotation.x = TILT;
    group.add(ring);
  });
  return group;
}

/** Step 5 · Kak Ros's record board on the far bank: row k holds the pattern f(Z_k) of Iman's list, a lamp lit for each 1. Origin at its foot. */
export function makeRecordBoard(mats: CannonMats) {
  const { darkTeak, lampOn, lampOff } = mats;
  const group = new THREE.Group();
  const lift = 0.25;
  group.add(place(new THREE.BoxGeometry(BOARD_W, BOARD_H, 0.04), darkTeak, 0, lift + BOARD_H / 2, -0.02));
  group.add(...map([-1, 1], (side) => place(new THREE.BoxGeometry(0.05, lift + 0.05, 0.05), darkTeak, (side * BOARD_W) / 2.3, (lift + 0.05) / 2, -0.02)));
  const rows = map(RUNNING_LIST, (rule) => patternOf(rule, COUNT));
  group.add(
    ...flatMap(rows, (bits, r) =>
      map(bits, (b, c) => {
        const p = lampAt(r, c);
        return place(new THREE.SphereGeometry(0.045, 12, 10), b === 1 ? lampOn : lampOff, p.x, p.y + lift, p.z);
      })
    )
  );
  forEach(range(COUNT), (r) => {
    const tag = plate(`Z${r + 1}`, "#5b3a22", "#f1e3c4", 0.14, 0.08);
    const p = lampAt(r, 0);
    tag.position.set(p.x - 0.2, p.y + lift, 0.02);
    group.add(tag);
  });
  return group;
}

/**
 * Step 6 · the diagonal pattern: a teal ring round place k of row k, and a row of lanterns under the board
 * lit where n ∉ Zₙ (here cannons 3 and 6). It differs from every row of the list at that row's own place.
 */
export function makeDiagonal(mats: CannonMats) {
  const { teal, flip, lampOff } = mats;
  const group = new THREE.Group();
  const lift = 0.25;
  group.add(...map(range(COUNT), (k) => {
    const p = lampAt(k, k);
    return place(new THREE.TorusGeometry(0.075, 0.01, 6, 24), teal, p.x, p.y + lift, p.z + 0.01);
  }));
  forEach(diagonalBits(RUNNING_LIST), (b, c) => {
    const p = lampAt(COUNT, c);
    group.add(place(new THREE.OctahedronGeometry(0.06, 0), b === 1 ? flip : lampOff, p.x, p.y + lift, p.z + 0.02));
  });
  return group;
}
