import * as THREE from "three";
import { createCeramicSurface } from "./surface-ceramic-water";
import type { SurfaceTextureSet, SharedSurfacePack } from "./types";

export interface BadgeMaterials {
  readonly teak: THREE.MeshStandardMaterial;
  readonly darkTeak: THREE.MeshStandardMaterial;
  readonly rattan: THREE.MeshStandardMaterial;
  readonly clay: THREE.MeshStandardMaterial;
  readonly gold: THREE.MeshStandardMaterial;
  readonly iron: THREE.MeshStandardMaterial;
  readonly clothCoral: THREE.MeshPhysicalMaterial;
  readonly clothTeal: THREE.MeshPhysicalMaterial;
  readonly clothIndigo: THREE.MeshPhysicalMaterial;
  readonly ribbonCoral: THREE.MeshPhysicalMaterial;
  readonly ribbonTeal: THREE.MeshPhysicalMaterial;
  readonly ribbonGold: THREE.MeshPhysicalMaterial;
  readonly ribbonGhost: THREE.MeshPhysicalMaterial;
  readonly lantern: THREE.MeshPhysicalMaterial;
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

/** Woven-cloth awning: striped canvas texture with a soft sheen. */
const cloth = (base: string, stripe: string) => {
  const set = createCeramicSurface(base, stripe);
  const { map, bumpMap, roughnessMap } = set;
  return new THREE.MeshPhysicalMaterial({
    map,
    bumpMap,
    bumpScale: 0.03,
    roughnessMap,
    roughness: 0.75,
    sheen: 0.6,
    sheenColor: new THREE.Color(stripe),
    side: THREE.DoubleSide,
  });
};

const ribbon = (color: number, emissive: number) =>
  new THREE.MeshPhysicalMaterial({ color, emissive, emissiveIntensity: 0.28, roughness: 0.3, clearcoat: 0.8 });

/** One material bundle for the market of seven badges. */
export function createBadgeMaterials(surface: SharedSurfacePack): BadgeMaterials {
  return {
    teak: textured(surface.teakPBR, 0.04, 0.55),
    darkTeak: textured(surface.darkTeakPBR, 0.045, 0.6),
    rattan: textured(surface.rattanPBR, 0.05, 0.6, 0xc9a35d),
    clay: textured(surface.clayPBR, 0.03, 0.7),
    gold: new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.4, metalness: 0.7 }),
    clothCoral: cloth("#d9543a", "#f3c27a"),
    clothTeal: cloth("#1f8f8a", "#a9e0d4"),
    clothIndigo: cloth("#3b3f8f", "#c9b8f0"),
    ribbonCoral: ribbon(0xf06449, 0x7a2412),
    ribbonTeal: ribbon(0x2bb3a3, 0x0b4a44),
    ribbonGold: ribbon(0xe6be5c, 0x6b4a10),
    ribbonGhost: new THREE.MeshPhysicalMaterial({
      color: 0xe6be5c,
      roughness: 0.3,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
    lantern: new THREE.MeshPhysicalMaterial({
      color: 0xffe2a8,
      emissive: 0xf0a43a,
      emissiveIntensity: 0.7,
      roughness: 0.3,
      transmission: 0.2,
    }),
  };
}
