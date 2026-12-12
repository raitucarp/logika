import * as THREE from "three";
import { createObsidianSpiralPBR, createSilverMirrorPBR } from "./pbr-mirror-vortex";
import type { PBRTextureSet, SharedPBRPack } from "./types";

export interface MirrorMats {
  teak: THREE.MeshStandardMaterial;
  darkTeak: THREE.MeshStandardMaterial;
  rattan: THREE.MeshStandardMaterial;
  clay: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  silver: THREE.MeshPhysicalMaterial;
  glass: THREE.MeshPhysicalMaterial;
  obsidian: THREE.MeshPhysicalMaterial;
  teal: THREE.MeshPhysicalMaterial;
  coral: THREE.MeshPhysicalMaterial;
  orb: THREE.MeshPhysicalMaterial;
}

const textured = (set: PBRTextureSet, bumpScale: number, roughness: number) =>
  new THREE.MeshStandardMaterial({
    map: set.map, bumpMap: set.bumpMap, bumpScale, roughnessMap: set.roughnessMap, roughness,
  });

const glazed = (set: PBRTextureSet) =>
  new THREE.MeshPhysicalMaterial({
    map: set.map, bumpMap: set.bumpMap, bumpScale: 0.02, roughnessMap: set.roughnessMap, roughness: 0.22, clearcoat: 0.9,
  });

/** One material bundle per stage: shared wood/rattan/clay plus the stage's own obsidian and silver. */
export function createMirrorMats(pbr: SharedPBRPack): MirrorMats {
  const spiral = createObsidianSpiralPBR();
  const silverSet = createSilverMirrorPBR();
  return {
    teak: textured(pbr.teakPBR, 0.04, 0.55),
    darkTeak: textured(pbr.darkTeakPBR, 0.045, 0.6),
    rattan: new THREE.MeshStandardMaterial({
      map: pbr.rattanPBR.map, bumpMap: pbr.rattanPBR.bumpMap, bumpScale: 0.05, color: 0xc9a35d, roughness: 0.6,
    }),
    clay: textured(pbr.clayPBR, 0.03, 0.7),
    gold: new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 }),
    silver: new THREE.MeshPhysicalMaterial({
      map: silverSet.map, bumpMap: silverSet.bumpMap, bumpScale: 0.01, roughnessMap: silverSet.roughnessMap,
      roughness: 0.06, metalness: 1, clearcoat: 1, side: THREE.DoubleSide,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xdff3f5, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.32, depthWrite: false,
    }),
    obsidian: new THREE.MeshPhysicalMaterial({
      map: spiral.map, bumpMap: spiral.bumpMap, bumpScale: 0.03, roughnessMap: spiral.roughnessMap,
      roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08,
    }),
    teal: glazed(pbr.tealCeramicPBR),
    coral: glazed(pbr.amberCeramicPBR),
    orb: new THREE.MeshPhysicalMaterial({
      color: 0xfff1d0, emissive: 0xf0b443, emissiveIntensity: 0.6, roughness: 0.12, clearcoat: 1,
    }),
  };
}
