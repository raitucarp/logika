import * as THREE from "three";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import type { SandeqHullMaterials } from "./sculpt-sandeq-hull";

/** Materials of the Majene beach: the teak bundle plus sand, sea, foam, bamboo, sailcloth, rope and flag cloths. */
export interface SandeqMaterials extends BadgeMaterials, SandeqHullMaterials {
  readonly sand: THREE.MeshStandardMaterial;
  readonly sea: THREE.MeshStandardMaterial;
  readonly foam: THREE.MeshStandardMaterial;
  readonly rope: THREE.MeshStandardMaterial;
  readonly flagOk: THREE.MeshStandardMaterial;
  readonly flagBad: THREE.MeshStandardMaterial;
  readonly palm: THREE.MeshStandardMaterial;
  readonly frond: THREE.MeshStandardMaterial;
}

const standard = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
const cloth = (color: number) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.8,
    side: THREE.DoubleSide,
    emissive: color,
    emissiveIntensity: 0.15,
  });

export function createSandeqMaterials(surface: SharedSurfacePack): SandeqMaterials {
  const badge = createBadgeMaterials(surface);
  return {
    ...badge,
    bamboo: standard(0xc9a85e, 0.6),
    wood: badge.darkTeak,
    cloth: standard(0xf3ecda, 0.85),
    sand: standard(0xe8d5a8, 0.95),
    sea: new THREE.MeshStandardMaterial({ color: 0x6fb7b4, roughness: 0.25 }),
    foam: standard(0xf6f1e4, 0.9),
    rope: standard(0xb08a55, 0.9),
    flagOk: cloth(0x2f8a4e),
    flagBad: cloth(0xc8392b),
    palm: standard(0x8a6a48, 0.9),
    frond: standard(0x4f8a3a, 0.85),
  };
}
