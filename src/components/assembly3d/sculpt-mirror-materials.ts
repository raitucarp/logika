import * as THREE from "three";
import { createObsidianSpiralSurface, createSilverMirrorSurface } from "./surface-mirror-vortex";
import { grainOf } from "./surface-textures";
import type { SurfaceTextureSet, SharedSurfacePack } from "./types";

export interface MirrorMaterials {
  readonly teak: THREE.MeshStandardMaterial;
  readonly darkTeak: THREE.MeshStandardMaterial;
  readonly rattan: THREE.MeshStandardMaterial;
  readonly clay: THREE.MeshStandardMaterial;
  readonly gold: THREE.MeshStandardMaterial;
  readonly silver: THREE.MeshPhysicalMaterial;
  readonly glass: THREE.MeshPhysicalMaterial;
  readonly obsidian: THREE.MeshPhysicalMaterial;
  readonly teal: THREE.MeshPhysicalMaterial;
  readonly coral: THREE.MeshPhysicalMaterial;
  readonly orb: THREE.MeshPhysicalMaterial;
}

const textured = ({ map, bumpMap, roughnessMap }: SurfaceTextureSet, bumpScale: number, roughness: number) =>
  new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale,
    roughnessMap,
    roughness,
  });

const glazed = ({ map, bumpMap, roughnessMap }: SurfaceTextureSet) =>
  new THREE.MeshPhysicalMaterial({
    map,
    bumpMap,
    bumpScale: 0.02,
    roughnessMap,
    roughness: 0.22,
    clearcoat: 0.9,
  });

/** One material bundle per stage: shared wood/rattan/clay plus the stage's own obsidian and silver. */
export function createMirrorMaterials(surface: SharedSurfacePack): MirrorMaterials {
  const spiral = createObsidianSpiralSurface();
  const { map, bumpMap, roughnessMap } = spiral;
  const silverSet = createSilverMirrorSurface();
  const { map: silverSetMap, bumpMap: silverSetBumpMap, roughnessMap: silverSetRoughnessMap } = silverSet;
  return {
    teak: textured(surface.teakPBR, 0.04, 0.55),
    darkTeak: textured(surface.darkTeakPBR, 0.045, 0.6),
    rattan: new THREE.MeshStandardMaterial({
      ...grainOf(surface.rattanPBR),
      bumpScale: 0.05,
      color: 0xc9a35d,
      roughness: 0.6,
    }),
    clay: textured(surface.clayPBR, 0.03, 0.7),
    gold: new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 }),
    silver: new THREE.MeshPhysicalMaterial({
      map: silverSetMap,
      bumpMap: silverSetBumpMap,
      bumpScale: 0.01,
      roughnessMap: silverSetRoughnessMap,
      roughness: 0.06,
      metalness: 1,
      clearcoat: 1,
      side: THREE.DoubleSide,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xdff3f5,
      roughness: 0.05,
      clearcoat: 1,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
    obsidian: new THREE.MeshPhysicalMaterial({
      map,
      bumpMap,
      bumpScale: 0.03,
      roughnessMap,
      roughness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    }),
    teal: glazed(surface.tealCeramicPBR),
    coral: glazed(surface.amberCeramicPBR),
    orb: new THREE.MeshPhysicalMaterial({
      color: 0xfff1d0,
      emissive: 0xf0b443,
      emissiveIntensity: 0.6,
      roughness: 0.12,
      clearcoat: 1,
    }),
  };
}
