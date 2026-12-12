import * as THREE from "three";
import type { PBRTextureSet, SharedPBRPack } from "./types";

export interface HarborMats {
  teak: THREE.MeshStandardMaterial;
  darkTeak: THREE.MeshStandardMaterial;
  rattan: THREE.MeshStandardMaterial;
  clay: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  sand: THREE.MeshStandardMaterial;
  hill: THREE.MeshStandardMaterial;
  leaf: THREE.MeshStandardMaterial;
  sea: THREE.MeshPhysicalMaterial;
  sail: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  laneTeal: THREE.MeshPhysicalMaterial;
  laneCoral: THREE.MeshPhysicalMaterial;
  laneGold: THREE.MeshPhysicalMaterial;
  pegOff: THREE.MeshStandardMaterial;
  lamp: THREE.MeshPhysicalMaterial;
  parchment: THREE.MeshStandardMaterial;
}

const textured = (set: PBRTextureSet, bumpScale: number, roughness: number, color = 0xffffff) =>
  new THREE.MeshStandardMaterial({
    map: set.map, bumpMap: set.bumpMap, bumpScale, roughnessMap: set.roughnessMap, roughness, color,
  });

const lane = (color: number, emissive: number) =>
  new THREE.MeshPhysicalMaterial({ color, emissive, emissiveIntensity: 0.3, roughness: 0.3, clearcoat: 0.8 });

/** One material bundle for the spice-harbour network diorama. */
export function createHarborMats(pbr: SharedPBRPack): HarborMats {
  return {
    teak: textured(pbr.teakPBR, 0.04, 0.55),
    darkTeak: textured(pbr.darkTeakPBR, 0.045, 0.6),
    rattan: textured(pbr.rattanPBR, 0.05, 0.6, 0xc9a35d),
    clay: textured(pbr.clayPBR, 0.03, 0.7),
    gold: new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xe8d29a, roughness: 0.92 }),
    hill: new THREE.MeshStandardMaterial({ color: 0x3f8a4e, roughness: 0.78 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x2c6e3b, roughness: 0.8 }),
    sea: new THREE.MeshPhysicalMaterial({
      map: pbr.tealWaterPBR.map, bumpMap: pbr.tealWaterPBR.bumpMap, bumpScale: 0.03,
      roughnessMap: pbr.tealWaterPBR.roughnessMap, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.92,
    }),
    sail: new THREE.MeshStandardMaterial({ color: 0xf6ead0, roughness: 0.7, side: THREE.DoubleSide }),
    stone: new THREE.MeshStandardMaterial({ color: 0xd9d2c3, roughness: 0.6 }),
    laneTeal: lane(0x2bb3a3, 0x0b4a44),
    laneCoral: lane(0xf06449, 0x7a2412),
    laneGold: lane(0xe6be5c, 0x6b4a10),
    pegOff: new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 0.7 }),
    lamp: new THREE.MeshPhysicalMaterial({
      color: 0xffe2a8, emissive: 0xf0a43a, emissiveIntensity: 0.8, roughness: 0.3, transmission: 0.2,
    }),
    parchment: new THREE.MeshStandardMaterial({ color: 0xf1e2bd, roughness: 0.85, side: THREE.DoubleSide }),
  };
}
