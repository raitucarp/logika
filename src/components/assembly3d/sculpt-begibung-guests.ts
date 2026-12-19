import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { GUESTS, GUEST_R, card, guestAngle, polar, type BegibungMats } from "./sculpt-begibung-mats";

/** A guest sitting cross-legged, facing +z: sarong, shirt, head, and a sapuq or kerudung. `ghost` fades it. */
export function seatedGuest(mats: BegibungMats, i: number, isGhost = false) {
  const { ghost, cloths, clothCoral, skin } = mats;
  const group = new THREE.Group();
  const cloth = isGhost ? ghost : cloths[i % cloths.length];
  const legs = place(new THREE.SphereGeometry(0.15, 16, 10), cloth, 0, 0.05, 0);
  legs.scale.set(1, 0.38, 0.8);
  group.add(legs, place(new THREE.CapsuleGeometry(0.075, 0.16, 4, 10), isGhost ? ghost : clothCoral, 0, 0.24, -0.03));
  group.add(place(new THREE.SphereGeometry(0.066, 14, 10), isGhost ? ghost : skin, 0, 0.44, -0.02));
  const hat = i % 2 === 0
    ? place(new THREE.CylinderGeometry(0.062, 0.072, 0.045, 14), cloth, 0, 0.5, -0.02)
    : place(new THREE.SphereGeometry(0.078, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), cloth, 0, 0.44, -0.03);
  group.add(hat);
  return group;
}

/**
 * Step 2 · the dulang and its four guests T = {t₁, t₂, t₃, t₄}: a footed tray under a banded tembolaq in the
 * middle, and the guests round it on the diagonals, each with a name card on a bamboo stick behind. Origin at
 * the floor's top centre.
 */
export function makeDulangAndGuests(mats: BegibungMats) {
  const { teak, gold, tembolaq, rattan } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.09, 0.12, 0.07, 18), teak, 0, 0.035, 0));
  group.add(place(new THREE.CylinderGeometry(0.26, 0.24, 0.03, 28), teak, 0, 0.085, 0));
  const rim = place(new THREE.TorusGeometry(0.26, 0.01, 6, 40), gold, 0, 0.1, 0);
  rim.rotation.x = Math.PI / 2;
  group.add(rim, place(new THREE.ConeGeometry(0.23, 0.2, 24, 1, true), tembolaq, 0, 0.2, 0));
  group.add(place(new THREE.SphereGeometry(0.025, 10, 8), gold, 0, 0.31, 0));
  forEach(range(GUESTS), (i) => {
    const angle = guestAngle(i);
    const guest = seatedGuest(mats, i);
    guest.position.copy(polar(GUEST_R, angle));
    guest.rotation.y = Math.atan2(-Math.cos(angle), -Math.sin(angle));
    const tag = card(`t${"₁₂₃₄"[i]}`);
    tag.position.copy(polar(GUEST_R + 0.16, angle, 0.66));
    const stick = place(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 6), rattan, 0, 0.31, 0);
    stick.position.copy(polar(GUEST_R + 0.16, angle, 0.31));
    group.add(guest, stick, tag);
  });
  return group;
}
