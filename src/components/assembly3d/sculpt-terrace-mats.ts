import * as THREE from "three";
import type { PBRTextureSet, SharedPBRPack } from "./types";

export interface TerraceMats {
  andesite: THREE.MeshStandardMaterial;
  darkAndesite: THREE.MeshStandardMaterial;
  moss: THREE.MeshStandardMaterial;
  teak: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  ribbonGold: THREE.MeshPhysicalMaterial;
  ribbonTeal: THREE.MeshPhysicalMaterial;
  ribbonCoral: THREE.MeshPhysicalMaterial;
  ribbonGhost: THREE.MeshPhysicalMaterial;
  lamp: THREE.MeshPhysicalMaterial;
}

const textured = (set: PBRTextureSet, bumpScale: number, roughness: number, color = 0xffffff) =>
  new THREE.MeshStandardMaterial({
    map: set.map, bumpMap: set.bumpMap, bumpScale, roughnessMap: set.roughnessMap, roughness, color,
  });

const ribbon = (color: number, emissive: number) =>
  new THREE.MeshPhysicalMaterial({ color, emissive, emissiveIntensity: 0.28, roughness: 0.3, clearcoat: 0.8 });

/** One material bundle for the stepped sanctuary: volcanic andesite, moss, teak and gilded rings. */
export function createTerraceMats(pbr: SharedPBRPack): TerraceMats {
  return {
    andesite: textured(pbr.clayPBR, 0.06, 0.88, 0x9a958c),
    darkAndesite: textured(pbr.clayPBR, 0.07, 0.92, 0x6a665f),
    moss: new THREE.MeshStandardMaterial({ color: 0x5f7d3a, roughness: 0.95 }),
    teak: textured(pbr.darkTeakPBR, 0.045, 0.6),
    gold: new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.4, metalness: 0.7 }),
    ribbonGold: ribbon(0xe6be5c, 0x6b4a10),
    ribbonTeal: ribbon(0x2bb3a3, 0x0b4a44),
    ribbonCoral: ribbon(0xf06449, 0x7a2412),
    ribbonGhost: new THREE.MeshPhysicalMaterial({
      color: 0xe6be5c, roughness: 0.3, transparent: true, opacity: 0.3, depthWrite: false,
    }),
    lamp: new THREE.MeshPhysicalMaterial({
      color: 0xffe2a8, emissive: 0xf0a43a, emissiveIntensity: 0.7, roughness: 0.3, transmission: 0.2,
    }),
  };
}
