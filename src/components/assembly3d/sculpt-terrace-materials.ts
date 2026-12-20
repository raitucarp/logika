import * as THREE from "three";
import type { SurfaceTextureSet, SharedSurfacePack } from "./types";

export interface TerraceMaterials {
  readonly andesite: THREE.MeshStandardMaterial;
  readonly darkAndesite: THREE.MeshStandardMaterial;
  readonly moss: THREE.MeshStandardMaterial;
  readonly teak: THREE.MeshStandardMaterial;
  readonly gold: THREE.MeshStandardMaterial;
  readonly iron: THREE.MeshStandardMaterial;
  readonly ribbonGold: THREE.MeshPhysicalMaterial;
  readonly ribbonTeal: THREE.MeshPhysicalMaterial;
  readonly ribbonCoral: THREE.MeshPhysicalMaterial;
  readonly ribbonGhost: THREE.MeshPhysicalMaterial;
  readonly lamp: THREE.MeshPhysicalMaterial;
}

const textured = (
  { map, bumpMap, roughnessMap }: SurfaceTextureSet,
  bumpScale: number,
  roughness: number,
  color = 0xffffff
) =>
  new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale,
    roughnessMap,
    roughness,
    color,
  });

const ribbon = (color: number, emissive: number) =>
  new THREE.MeshPhysicalMaterial({ color, emissive, emissiveIntensity: 0.28, roughness: 0.3, clearcoat: 0.8 });

/** One material bundle for the stepped sanctuary: volcanic andesite, moss, teak and gilded rings. */
export function createTerraceMaterials(surface: SharedSurfacePack): TerraceMaterials {
  return {
    andesite: textured(surface.clayPBR, 0.06, 0.88, 0x9a958c),
    darkAndesite: textured(surface.clayPBR, 0.07, 0.92, 0x6a665f),
    moss: new THREE.MeshStandardMaterial({ color: 0x5f7d3a, roughness: 0.95 }),
    teak: textured(surface.darkTeakPBR, 0.045, 0.6),
    gold: new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.4, metalness: 0.7 }),
    ribbonGold: ribbon(0xe6be5c, 0x6b4a10),
    ribbonTeal: ribbon(0x2bb3a3, 0x0b4a44),
    ribbonCoral: ribbon(0xf06449, 0x7a2412),
    ribbonGhost: new THREE.MeshPhysicalMaterial({
      color: 0xe6be5c,
      roughness: 0.3,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    }),
    lamp: new THREE.MeshPhysicalMaterial({
      color: 0xffe2a8,
      emissive: 0xf0a43a,
      emissiveIntensity: 0.7,
      roughness: 0.3,
      transmission: 0.2,
    }),
  };
}
