import * as THREE from "three";
import { createCeramicPBR } from "./pbr-ceramic-water";
import type { PBRTextureSet, SharedPBRPack } from "./types";

export interface BadgeMats {
  teak: THREE.MeshStandardMaterial;
  darkTeak: THREE.MeshStandardMaterial;
  rattan: THREE.MeshStandardMaterial;
  clay: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  clothCoral: THREE.MeshPhysicalMaterial;
  clothTeal: THREE.MeshPhysicalMaterial;
  clothIndigo: THREE.MeshPhysicalMaterial;
  ribbonCoral: THREE.MeshPhysicalMaterial;
  ribbonTeal: THREE.MeshPhysicalMaterial;
  ribbonGold: THREE.MeshPhysicalMaterial;
  ribbonGhost: THREE.MeshPhysicalMaterial;
  lantern: THREE.MeshPhysicalMaterial;
}

const textured = (set: PBRTextureSet, bumpScale: number, roughness: number, color = 0xffffff) =>
  new THREE.MeshStandardMaterial({
    map: set.map, bumpMap: set.bumpMap, bumpScale, roughnessMap: set.roughnessMap, roughness, color,
  });

/** Woven-cloth awning: striped canvas texture with a soft sheen. */
const cloth = (base: string, stripe: string) => {
  const set = createCeramicPBR(base, stripe);
  return new THREE.MeshPhysicalMaterial({
    map: set.map, bumpMap: set.bumpMap, bumpScale: 0.03, roughnessMap: set.roughnessMap, roughness: 0.75,
    sheen: 0.6, sheenColor: new THREE.Color(stripe), side: THREE.DoubleSide,
  });
};

const ribbon = (color: number, emissive: number) =>
  new THREE.MeshPhysicalMaterial({ color, emissive, emissiveIntensity: 0.28, roughness: 0.3, clearcoat: 0.8 });

/** One material bundle for the market of seven badges. */
export function createBadgeMats(pbr: SharedPBRPack): BadgeMats {
  return {
    teak: textured(pbr.teakPBR, 0.04, 0.55),
    darkTeak: textured(pbr.darkTeakPBR, 0.045, 0.6),
    rattan: textured(pbr.rattanPBR, 0.05, 0.6, 0xc9a35d),
    clay: textured(pbr.clayPBR, 0.03, 0.7),
    gold: new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.4, metalness: 0.7 }),
    clothCoral: cloth("#d9543a", "#f3c27a"),
    clothTeal: cloth("#1f8f8a", "#a9e0d4"),
    clothIndigo: cloth("#3b3f8f", "#c9b8f0"),
    ribbonCoral: ribbon(0xf06449, 0x7a2412),
    ribbonTeal: ribbon(0x2bb3a3, 0x0b4a44),
    ribbonGold: ribbon(0xe6be5c, 0x6b4a10),
    ribbonGhost: new THREE.MeshPhysicalMaterial({
      color: 0xe6be5c, roughness: 0.3, transparent: true, opacity: 0.32, depthWrite: false,
    }),
    lantern: new THREE.MeshPhysicalMaterial({
      color: 0xffe2a8, emissive: 0xf0a43a, emissiveIntensity: 0.7, roughness: 0.3, transmission: 0.2,
    }),
  };
}
