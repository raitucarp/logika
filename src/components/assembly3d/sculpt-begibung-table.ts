import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import {
  GUESTS,
  GUEST_RADIUS,
  PLATE_RADIUS,
  bowlSpot,
  card,
  guestAngle,
  polar,
  type BegibungMaterials,
} from "./sculpt-begibung-materials";

/** A thin glowing cord lying just above the mat from a to b (the cords of f and g). */
export function cord(start: THREE.Vector3, end: THREE.Vector3, material: THREE.Material, inset = 0.08) {
  const span = end.clone().sub(start);
  const direction = span.clone().normalize();
  const length = Math.max(0.02, span.length() - 2 * inset);
  const mesh = place(new THREE.CylinderGeometry(0.008, 0.008, length, 6), material, 0, 0, 0);
  mesh.position.copy(start).addScaledVector(direction, inset + length / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
  return mesh;
}

/** A plate and its blue band, at p. */
function plateAt(materials: BegibungMaterials, vector: THREE.Vector3) {
  const { china, band: bandMaterial } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.075, 0.06, 0.014, 22), china, 0, 0.007, 0));
  const band = place(new THREE.TorusGeometry(0.065, 0.005, 6, 28), bandMaterial, 0, 0.015, 0);
  band.rotation.x = Math.PI / 2;
  group.add(band);
  group.position.copy(vector);
  return group;
}

/** A clay kobokan of water with a slice of lime, at p. */
function kobokanAt(materials: BegibungMaterials, vector: THREE.Vector3) {
  const { bowl, water: waterMaterial, lime } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.05, 0.036, 0.05, 18), bowl, 0, 0.025, 0));
  const water = place(new THREE.CircleGeometry(0.046, 18), waterMaterial, 0, 0.046, 0);
  water.rotation.x = -Math.PI / 2;
  group.add(water, place(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 10), lime, 0.012, 0.049, 0.008));
  group.position.copy(vector);
  return group;
}

/** Step 3 · the plates P = {p₁, …, p₄}, p_i in front of guest t_i, each tied to its guest by a teal cord: f(t_i) = p_i. */
export function makePlates(materials: BegibungMaterials) {
  const group = new THREE.Group();
  const placeGuestPlate = (guestIndex: number) => {
    const angle = guestAngle(guestIndex);
    const vector = polar(PLATE_RADIUS, angle);
    group.add(
      plateAt(materials, vector),
      cord(polar(GUEST_RADIUS, angle, 0.02), vector.clone().setY(0.02), materials.cordTeal, 0.1)
    );
  };
  forEach(range(GUESTS), placeGuestPlate);
  return group;
}

/** Step 4 · the kobokan K = {k₁, …, k₄}, k_i right of plate p_i, tied to it by a gold cord: g(p_i) = k_i. */
export function makeKobokan(materials: BegibungMaterials) {
  const group = new THREE.Group();
  const placeGuestKobokan = (guestIndex: number) => {
    const platePoint = polar(PLATE_RADIUS, guestAngle(guestIndex), 0.02);
    const bowlPoint = bowlSpot(guestIndex);
    group.add(
      kobokanAt(materials, bowlPoint),
      cord(platePoint, bowlPoint.clone().setY(0.02), materials.cordGold, 0.06)
    );
  };
  forEach(range(GUESTS), placeGuestKobokan);
  return group;
}

/**
 * Step 5 · the owner cards: a small card standing behind each kobokan names its guest, so "whose bowl is this?"
 * always has exactly one answer: (g ∘ f)⁻¹(k_i) = t_i, the inverse of a bijection.
 */
export function makeOwnerCards(materials: BegibungMaterials) {
  const group = new THREE.Group();
  const placeOwnerCard = (guestIndex: number) => {
    const vector = bowlSpot(guestIndex);
    const tag = card(`k${"₁₂₃₄"[guestIndex]}→t${"₁₂₃₄"[guestIndex]}`, "#1f5c6e", "#ffffff", 0.2, 0.08);
    tag.position.set(vector.x, 0.16, vector.z);
    group.add(
      tag,
      place(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 6), materials.rattan, vector.x, 0.06, vector.z - 0.004)
    );
  };
  forEach(range(GUESTS), placeOwnerCard);
  return group;
}
