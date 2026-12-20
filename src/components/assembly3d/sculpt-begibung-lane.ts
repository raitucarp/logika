import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { card, type BegibungMaterials } from "./sculpt-begibung-materials";
import { seatedGuest } from "./sculpt-begibung-guests";

/** Places on the endless lane drawn, the gap between them, and how far the lane bends away towards the back. */
export const LANE_PLACES = 10;
const GAP = 0.3;
const BEND = 0.006;

/** Where place n of the lane is, in the lane's own frame (place 0 at the origin). */
export const laneAt = (placeNumber: number) =>
  new THREE.Vector3(placeNumber * GAP, 0, -BEND * placeNumber * placeNumber);

/**
 * Step 6 · the endless lane of the nyongkolan guests: small mats numbered 0, 1, 2, … running off from the
 * berugaq and bending away into the distance; guest n sits at place 2n (odd places hold a small dulang), so every
 * guest has a place and every
 * even place a guest: ℕ ≈ E, although E is only part of ℕ. Far places and guests fade.
 */
export function makeLane(materials: BegibungMaterials) {
  const { ghost, pandan, teak, tembolaq } = materials;
  const group = new THREE.Group();
  const layLaneSeat = (lanePlaceIndex: number) => {
    const vector = laneAt(lanePlaceIndex);
    const isFar = lanePlaceIndex >= 7;
    const material = place(new THREE.BoxGeometry(0.24, 0.012, 0.24), isFar ? ghost : pandan, vector.x, 0.006, vector.z);
    const tag = card(String(lanePlaceIndex), lanePlaceIndex % 2 === 0 ? "#e6be5c" : "#f1e3c4", "#2a1a10", 0.1, 0.065);
    tag.position.set(vector.x, 0.035, vector.z + 0.16);
    tag.rotation.x = -0.6;
    group.add(material, tag);
    if (lanePlaceIndex % 2 !== 0) {
      group.add(
        place(new THREE.CylinderGeometry(0.07, 0.08, 0.05, 16), isFar ? ghost : teak, vector.x, 0.037, vector.z)
      );
      group.add(
        place(new THREE.ConeGeometry(0.065, 0.06, 16, 1, true), isFar ? ghost : tembolaq, vector.x, 0.09, vector.z)
      );
      return;
    }
    const guest = seatedGuest(materials, lanePlaceIndex / 2, isFar);
    guest.scale.setScalar(0.7);
    guest.position.set(vector.x, 0.012, vector.z);
    group.add(guest);
  };
  forEach(range(LANE_PLACES), layLaneSeat);
  const placeDistantDot = (index: number) => {
    const vector = laneAt(LANE_PLACES + index * 0.8);
    group.add(place(new THREE.SphereGeometry(0.025, 8, 6), ghost, vector.x, 0.03, vector.z));
  };
  forEach(range(3), placeDistantDot);
  return group;
}
