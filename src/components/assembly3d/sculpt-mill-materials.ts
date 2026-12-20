import * as THREE from "three";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the Lok Baintan rice mill: the badge-market bundle plus burlap, bamboo, river water, rope and padi. */
export interface MillMaterials extends BadgeMaterials {
  readonly burlap: THREE.MeshStandardMaterial;
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly water: THREE.MeshPhysicalMaterial;
  readonly rope: THREE.MeshStandardMaterial;
  readonly padi: THREE.MeshStandardMaterial;
  readonly ghost: THREE.MeshPhysicalMaterial;
  /** Rattan seen from both sides, for the open bakul. */
  readonly weave: THREE.MeshStandardMaterial;
}

export function createMillMaterials(surface: SharedSurfacePack): MillMaterials {
  const base = createBadgeMaterials(surface);
  const weave = base.rattan.clone();
  weave.side = THREE.DoubleSide;
  return {
    ...base,
    weave,
    burlap: new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.95 }),
    bamboo: new THREE.MeshStandardMaterial({ color: 0xb9a35a, roughness: 0.5 }),
    water: new THREE.MeshPhysicalMaterial({
      color: 0x3d7f78,
      roughness: 0.15,
      metalness: 0.05,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.88,
    }),
    rope: new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.85 }),
    padi: new THREE.MeshStandardMaterial({ color: 0xe2c46a, roughness: 0.8 }),
    ghost: new THREE.MeshPhysicalMaterial({
      color: 0xf06449,
      roughness: 0.3,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  };
}

/** A plump burlap sack of padi standing at (x, z) on a surface at height `base`. */
export function makeSackMesh(materials: MillMaterials, x: number, z: number, base = 0.05, scale = 1) {
  const { burlap, rope, padi } = materials;
  const group = new THREE.Group();
  const body = place(new THREE.SphereGeometry(0.11, 18, 14), burlap, 0, 0.11, 0);
  body.scale.set(1, 1.25, 0.9);
  const neck = place(new THREE.CylinderGeometry(0.03, 0.055, 0.07, 12), burlap, 0, 0.255, 0);
  const tie = place(new THREE.TorusGeometry(0.036, 0.01, 6, 14), rope, 0, 0.25, 0);
  tie.rotation.x = Math.PI / 2;
  const tuft = place(new THREE.ConeGeometry(0.035, 0.05, 8), padi, 0, 0.31, 0);
  group.add(body, neck, tie, tuft);
  group.scale.setScalar(scale);
  group.position.set(x, base, z);
  return group;
}

/** An open rattan bakul at (x, z); `filled` heaps husked rice inside. */
export function makeBakulMesh(materials: MillMaterials, x: number, z: number, isFilled: boolean, base = 0.05) {
  const { weave, darkTeak, padi } = materials;
  const group = new THREE.Group();
  const wall = place(new THREE.CylinderGeometry(0.15, 0.1, 0.17, 22, 1, true), weave, 0, 0.085, 0);
  const floor = place(new THREE.CircleGeometry(0.1, 22), weave, 0, 0.005, 0);
  floor.rotation.x = -Math.PI / 2;
  const rim = place(new THREE.TorusGeometry(0.15, 0.012, 6, 28), darkTeak, 0, 0.17, 0);
  rim.rotation.x = Math.PI / 2;
  group.add(wall, floor, rim);
  if (isFilled) {
    const heap = place(new THREE.SphereGeometry(0.13, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), padi, 0, 0.12, 0);
    heap.scale.y = 0.55;
    group.add(heap);
  }
  group.position.set(x, base, z);
  return group;
}

/** A flat ulin board whose top is at y = 0.05. */
export const makeMillBoard = ({ teak }: MillMaterials, width: number, depth: number) =>
  place(new THREE.BoxGeometry(width, 0.05, depth), teak, 0, 0.025, 0);
