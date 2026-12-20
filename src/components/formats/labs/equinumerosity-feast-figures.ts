import * as THREE from "three";
import { addAll } from "@/lib/three-add";

export const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** Sarong, shirt and head-cloth colours of the diners (songket reds, indigo, leaf green, plum, ochre). */
const SARONG = [0x8a2b2b, 0x2f3d6b, 0x2f6b4a, 0x6b2f5a, 0xb07a2a, 0x3a5a6b];
const SHIRT = [0x1f1f24, 0xf1e3c4, 0xc9563a, 0x1f1f24, 0x7aa38a, 0xe9cf8a];
const SKIN = 0x8a5a3a;

const standard = (color: number, opacity: number) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.75,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 0.6,
  });

export interface DinerParts {
  readonly group: THREE.Group;
  /** The shirt, whose glow shows hover and choice. */
  readonly shirt: THREE.MeshStandardMaterial;
  /** Invisible box used for clicking. */
  readonly hit: THREE.Mesh;
}

/**
 * A diner sitting cross-legged on the mat, facing +z: folded legs in a sarong, a shirt, the head, and a head cloth
 * (a sapuq for men, a kerudung for women, alternating). `opacity` below 1 fades the far guests of the endless circle.
 */
export function makeDiner(index: number, opacity = 1): DinerParts {
  const group = new THREE.Group();
  const shirt = standard(SHIRT[index % SHIRT.length], opacity);
  const legs = mesh(
    new THREE.SphereGeometry(0.17, 16, 10),
    standard(SARONG[index % SARONG.length], opacity),
    0,
    0.06,
    0
  );
  legs.scale.set(1, 0.38, 0.8);
  group.add(legs, mesh(new THREE.CapsuleGeometry(0.085, 0.18, 4, 10), shirt, 0, 0.27, -0.03));
  group.add(mesh(new THREE.SphereGeometry(0.075, 14, 10), standard(SKIN, opacity), 0, 0.5, -0.02));
  const cloth = standard(SARONG[(index + 3) % SARONG.length], opacity);
  const sapuq = () => [
    mesh(new THREE.CylinderGeometry(0.07, 0.082, 0.05, 14), cloth, 0, 0.56, -0.02),
    mesh(new THREE.ConeGeometry(0.03, 0.06, 6), cloth, 0, 0.6, 0.05),
  ];
  const veil = () => [
    mesh(new THREE.SphereGeometry(0.088, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), cloth, 0, 0.5, -0.03),
  ];
  addAll(group, ...(index % 2 === 0 ? sapuq() : veil()));
  const hit = mesh(new THREE.BoxGeometry(0.42, 0.7, 0.42), new THREE.MeshBasicMaterial({ visible: false }), 0, 0.35, 0);
  group.add(hit);
  return { group, shirt, hit };
}

/** Inaq Sinah standing, facing +z, a kobokan held before her. */
export function makeServer() {
  const group = new THREE.Group();
  group.add(mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.42, 14), standard(0x6b2f5a, 1), 0, 0.21, 0));
  group.add(mesh(new THREE.CapsuleGeometry(0.09, 0.2, 4, 10), standard(0xe9cf8a, 1), 0, 0.56, 0));
  group.add(mesh(new THREE.SphereGeometry(0.078, 14, 10), standard(SKIN, 1), 0, 0.82, 0));
  group.add(
    mesh(
      new THREE.SphereGeometry(0.09, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
      standard(0x2f6b4a, 1),
      0,
      0.82,
      -0.01
    )
  );
  const held = mesh(new THREE.CylinderGeometry(0.06, 0.042, 0.055, 18), standard(0xb5653a, 1), 0, 0.5, 0.15);
  group.add(held);
  return { group, held };
}
