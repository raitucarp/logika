import * as THREE from "three";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the sago kitchen on Lake Sentani: the badge-market bundle plus bark, pith, frond, lake water, starch and papeda. */
export interface SagoMaterials extends BadgeMaterials {
  readonly bark: THREE.MeshStandardMaterial;
  readonly pith: THREE.MeshStandardMaterial;
  readonly frond: THREE.MeshStandardMaterial;
  readonly lake: THREE.MeshPhysicalMaterial;
  readonly starch: THREE.MeshStandardMaterial;
  readonly papeda: THREE.MeshPhysicalMaterial;
  readonly fire: THREE.MeshStandardMaterial;
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly hill: THREE.MeshStandardMaterial;
}

export function createSagoMaterials(surface: SharedSurfacePack): SagoMaterials {
  return {
    ...createBadgeMaterials(surface),
    bark: new THREE.MeshStandardMaterial({ color: 0x5b3a22, roughness: 0.92 }),
    pith: new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.8 }),
    frond: new THREE.MeshStandardMaterial({ color: 0x7d8a3a, roughness: 0.6, side: THREE.DoubleSide }),
    lake: new THREE.MeshPhysicalMaterial({
      color: 0x3f7f86,
      roughness: 0.12,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.9,
    }),
    starch: new THREE.MeshStandardMaterial({ color: 0xf7f3ea, roughness: 0.7 }),
    papeda: new THREE.MeshPhysicalMaterial({ color: 0xd8e2d4, roughness: 0.15, transmission: 0.3, clearcoat: 0.6 }),
    fire: new THREE.MeshStandardMaterial({
      color: 0xffa040,
      emissive: 0xff6a10,
      emissiveIntensity: 1.5,
      roughness: 0.4,
    }),
    bamboo: new THREE.MeshStandardMaterial({ color: 0xb9a35a, roughness: 0.5 }),
    hill: new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 0.95 }),
  };
}

/** A cord from `from` to `to` that sags (or arches, with a negative sag) through its middle. */
export function cord(material: THREE.Material, from: THREE.Vector3, to: THREE.Vector3, lift = 0.12, radius = 0.012) {
  const mid = from.clone().add(to).multiplyScalar(0.5);
  mid.y += lift;
  const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
  return place(new THREE.TubeGeometry(curve, 24, radius, 6, false), material, 0, 0, 0);
}

/** A section of sago trunk lying along x: dark bark round a pale pith face at both ends. */
export function sagoLog(materials: SagoMaterials, length = 0.42, radius = 0.08) {
  const { bark: barkMaterial, pith } = materials;
  const group = new THREE.Group();
  const bark = place(new THREE.CylinderGeometry(radius, radius, length, 16), barkMaterial, 0, 0, 0);
  bark.rotation.z = Math.PI / 2;
  group.add(bark);
  const placePithFace = (side: number) => {
    const face = place(new THREE.CircleGeometry(radius * 0.86, 16), pith, side * (length / 2 + 0.002), 0, 0);
    face.rotation.y = (side * Math.PI) / 2;
    group.add(face);
  };
  [-1, 1].forEach(placePithFace);
  return group;
}

/** A palung peras: a half-pipe of sago frond on two short legs, with a fibre sieve and wet starch at its foot. */
export function palung(materials: SagoMaterials) {
  const { frond, teak, starch } = materials;
  const group = new THREE.Group();
  const trough = place(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 14, 1, true, 0, Math.PI), frond, 0, 0.16, 0);
  trough.rotation.z = -Math.PI / 2 - 0.12;
  group.add(trough);
  const placePalungLeg = (x: number) => group.add(place(new THREE.BoxGeometry(0.03, 0.14, 0.16), teak, x, 0.07, 0));
  [-0.18, 0.18].forEach(placePalungLeg);
  group.add(place(new THREE.CylinderGeometry(0.07, 0.07, 0.015, 14), starch, 0.2, 0.12, 0));
  return group;
}

/** A clay belanga on three hearth stones; a lit one has a fire under it and papeda at its mouth, a cold one is empty. */
export function belanga(materials: SagoMaterials, isLit = true) {
  const { clay, iron, papeda, fire } = materials;
  const group = new THREE.Group();
  const pot = place(new THREE.SphereGeometry(0.15, 20, 14), clay, 0, 0.2, 0);
  pot.scale.y = 0.82;
  group.add(pot);
  const addStoneIndex = (stoneIndex: number) =>
    group.add(
      place(
        new THREE.DodecahedronGeometry(0.05),
        iron,
        Math.cos((stoneIndex * 2 * Math.PI) / 3) * 0.13,
        0.04,
        Math.sin((stoneIndex * 2 * Math.PI) / 3) * 0.13
      )
    );
  [0, 1, 2].forEach(addStoneIndex);
  if (isLit) {
    group.add(place(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 18), papeda, 0, 0.32, 0));
    group.add(place(new THREE.ConeGeometry(0.05, 0.1, 8), fire, 0, 0.05, 0));
  }
  return group;
}
