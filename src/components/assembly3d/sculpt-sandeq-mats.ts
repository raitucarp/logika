import * as THREE from "three";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import type { SandeqHullMats } from "./sculpt-sandeq-hull";

/** Materials of the Majene beach: the teak bundle plus sand, sea, foam, bamboo, sailcloth, rope and flag cloths. */
export interface SandeqMats extends BadgeMats, SandeqHullMats {
  readonly sand: THREE.MeshStandardMaterial;
  readonly sea: THREE.MeshStandardMaterial;
  readonly foam: THREE.MeshStandardMaterial;
  readonly rope: THREE.MeshStandardMaterial;
  readonly flagOk: THREE.MeshStandardMaterial;
  readonly flagBad: THREE.MeshStandardMaterial;
  readonly palm: THREE.MeshStandardMaterial;
  readonly frond: THREE.MeshStandardMaterial;
}

const std = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
const cloth = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.15 });

export function createSandeqMats(pbr: SharedPBRPack): SandeqMats {
  const badge = createBadgeMats(pbr);
  return {
    ...badge,
    bamboo: std(0xc9a85e, 0.6),
    wood: badge.darkTeak,
    cloth: std(0xf3ecda, 0.85),
    sand: std(0xe8d5a8, 0.95),
    sea: new THREE.MeshStandardMaterial({ color: 0x6fb7b4, roughness: 0.25 }),
    foam: std(0xf6f1e4, 0.9),
    rope: std(0xb08a55, 0.9),
    flagOk: cloth(0x2f8a4e),
    flagBad: cloth(0xc8392b),
    palm: std(0x8a6a48, 0.9),
    frond: std(0x4f8a3a, 0.85),
  };
}
