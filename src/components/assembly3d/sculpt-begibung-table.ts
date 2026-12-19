import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { GUESTS, GUEST_R, PLATE_R, bowlSpot, card, guestAngle, polar, type BegibungMats } from "./sculpt-begibung-mats";

/** A thin glowing cord lying just above the mat from a to b (the cords of f and g). */
export function cord(a: THREE.Vector3, b: THREE.Vector3, mat: THREE.Material, inset = 0.08) {
  const v = b.clone().sub(a);
  const u = v.clone().normalize();
  const len = Math.max(0.02, v.length() - 2 * inset);
  const mesh = place(new THREE.CylinderGeometry(0.008, 0.008, len, 6), mat, 0, 0, 0);
  mesh.position.copy(a).addScaledVector(u, inset + len / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u);
  return mesh;
}

/** A plate and its blue band, at p. */
function plateAt(mats: BegibungMats, p: THREE.Vector3) {
  const { china, band: bandMat } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.075, 0.06, 0.014, 22), china, 0, 0.007, 0));
  const band = place(new THREE.TorusGeometry(0.065, 0.005, 6, 28), bandMat, 0, 0.015, 0);
  band.rotation.x = Math.PI / 2;
  group.add(band);
  group.position.copy(p);
  return group;
}

/** A clay kobokan of water with a slice of lime, at p. */
function kobokanAt(mats: BegibungMats, p: THREE.Vector3) {
  const { bowl, water: waterMat, lime } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.05, 0.036, 0.05, 18), bowl, 0, 0.025, 0));
  const water = place(new THREE.CircleGeometry(0.046, 18), waterMat, 0, 0.046, 0);
  water.rotation.x = -Math.PI / 2;
  group.add(water, place(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 10), lime, 0.012, 0.049, 0.008));
  group.position.copy(p);
  return group;
}

/** Step 3 · the plates P = {p₁, …, p₄}, p_i in front of guest t_i, each tied to its guest by a teal cord: f(t_i) = p_i. */
export function makePlates(mats: BegibungMats) {
  const group = new THREE.Group();
  forEach(range(GUESTS), (i) => {
    const angle = guestAngle(i);
    const p = polar(PLATE_R, angle);
    group.add(plateAt(mats, p), cord(polar(GUEST_R, angle, 0.02), p.clone().setY(0.02), mats.cordTeal, 0.1));
  });
  return group;
}

/** Step 4 · the kobokan K = {k₁, …, k₄}, k_i right of plate p_i, tied to it by a gold cord: g(p_i) = k_i. */
export function makeKobokan(mats: BegibungMats) {
  const group = new THREE.Group();
  forEach(range(GUESTS), (i) => {
    const p = polar(PLATE_R, guestAngle(i), 0.02);
    const k = bowlSpot(i);
    group.add(kobokanAt(mats, k), cord(p, k.clone().setY(0.02), mats.cordGold, 0.06));
  });
  return group;
}

/**
 * Step 5 · the owner cards: a small card standing behind each kobokan names its guest, so "whose bowl is this?"
 * always has exactly one answer: (g ∘ f)⁻¹(k_i) = t_i, the inverse of a bijection.
 */
export function makeOwnerCards(mats: BegibungMats) {
  const group = new THREE.Group();
  forEach(range(GUESTS), (i) => {
    const k = bowlSpot(i);
    const tag = card(`k${"₁₂₃₄"[i]}→t${"₁₂₃₄"[i]}`, "#1f5c6e", "#ffffff", 0.2, 0.08);
    tag.position.set(k.x, 0.16, k.z);
    group.add(tag, place(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 6), mats.rattan, k.x, 0.06, k.z - 0.004));
  });
  return group;
}
