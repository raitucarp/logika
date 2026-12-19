import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card, type BegibungMats } from "./sculpt-begibung-mats";
import { seatedGuest } from "./sculpt-begibung-guests";

/** Places on the endless lane drawn, the gap between them, and how far the lane bends away towards the back. */
export const LANE_PLACES = 10;
const GAP = 0.3;
const BEND = 0.006;

/** Where place n of the lane is, in the lane's own frame (place 0 at the origin). */
export const laneAt = (n: number) => new THREE.Vector3(n * GAP, 0, -BEND * n * n);

/**
 * Step 6 · the endless lane of the nyongkolan guests: small mats numbered 0, 1, 2, … running off from the
 * berugaq and bending away into the distance; guest n sits at place 2n (odd places hold a small dulang), so every
 * guest has a place and every
 * even place a guest: ℕ ≈ E, although E is only part of ℕ. Far places and guests fade.
 */
export function makeLane(mats: BegibungMats) {
  const { ghost, pandan, teak, tembolaq } = mats;
  const group = new THREE.Group();
  forEach(range(LANE_PLACES), (n) => {
    const p = laneAt(n);
    const isFar = n >= 7;
    const mat = place(new THREE.BoxGeometry(0.24, 0.012, 0.24), isFar ? ghost : pandan, p.x, 0.006, p.z);
    const tag = card(String(n), n % 2 === 0 ? "#e6be5c" : "#f1e3c4", "#2a1a10", 0.1, 0.065);
    tag.position.set(p.x, 0.035, p.z + 0.16);
    tag.rotation.x = -0.6;
    group.add(mat, tag);
    if (n % 2 !== 0) {
      group.add(place(new THREE.CylinderGeometry(0.07, 0.08, 0.05, 16), isFar ? ghost : teak, p.x, 0.037, p.z));
      group.add(place(new THREE.ConeGeometry(0.065, 0.06, 16, 1, true), isFar ? ghost : tembolaq, p.x, 0.09, p.z));
      return;
    }
    const guest = seatedGuest(mats, n / 2, isFar);
    guest.scale.setScalar(0.7);
    guest.position.set(p.x, 0.012, p.z);
    group.add(guest);
  });
  forEach(range(3), (k) => {
    const p = laneAt(LANE_PLACES + k * 0.8);
    group.add(place(new THREE.SphereGeometry(0.025, 8, 6), ghost, p.x, 0.03, p.z));
  });
  return group;
}
