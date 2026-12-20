import * as THREE from "three";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";

/** Materials of the relation-weaving workshop: the badge-market bundle plus bamboo, a steel blade and ulos threads. */
export interface LoomMaterials extends BadgeMaterials {
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly blade: THREE.MeshStandardMaterial;
  /** Red thread of the morning boats (P) and black thread of the evening boats (Q). */
  readonly ribbonRed: THREE.MeshPhysicalMaterial;
  readonly ribbonBlack: THREE.MeshPhysicalMaterial;
}

export const createLoomMaterials = (surface: SharedSurfacePack): LoomMaterials => ({
  ...createBadgeMaterials(surface),
  bamboo: new THREE.MeshStandardMaterial({ color: 0xb9a35a, roughness: 0.55 }),
  blade: new THREE.MeshStandardMaterial({ color: 0xcfd6dc, roughness: 0.2, metalness: 0.9 }),
  ribbonRed: new THREE.MeshPhysicalMaterial({
    color: 0xc8352b,
    emissive: 0x5a120c,
    emissiveIntensity: 0.3,
    roughness: 0.45,
    sheen: 0.6,
  }),
  ribbonBlack: new THREE.MeshPhysicalMaterial({
    color: 0x24211f,
    roughness: 0.4,
    sheen: 0.8,
    sheenColor: new THREE.Color(0x8a8070),
  }),
});
