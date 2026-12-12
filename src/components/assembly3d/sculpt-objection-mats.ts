import * as THREE from "three";
import type { PBRTextureSet, SharedPBRPack } from "./types";

export interface ObjectionMats {
  teak: THREE.MeshStandardMaterial;
  darkTeak: THREE.MeshStandardMaterial;
  rattan: THREE.MeshStandardMaterial;
  clay: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  teal: THREE.MeshPhysicalMaterial;
  coral: THREE.MeshPhysicalMaterial;
  cream: THREE.MeshPhysicalMaterial;
  rope: THREE.MeshStandardMaterial;
}

const textured = (set: PBRTextureSet, bumpScale: number, roughness: number) =>
  new THREE.MeshStandardMaterial({
    map: set.map, bumpMap: set.bumpMap, bumpScale, roughnessMap: set.roughnessMap, roughness,
  });

const glazed = (set: PBRTextureSet) =>
  new THREE.MeshPhysicalMaterial({
    map: set.map, bumpMap: set.bumpMap, bumpScale: 0.02, roughnessMap: set.roughnessMap, roughness: 0.22, clearcoat: 0.9,
  });

/** One material bundle for the "Pendapa Tiga Keberatan" stage, built from the shared PBR pack. */
export function createObjectionMats(pbr: SharedPBRPack): ObjectionMats {
  return {
    teak: textured(pbr.teakPBR, 0.04, 0.55),
    darkTeak: textured(pbr.darkTeakPBR, 0.045, 0.6),
    rattan: new THREE.MeshStandardMaterial({
      map: pbr.rattanPBR.map, bumpMap: pbr.rattanPBR.bumpMap, bumpScale: 0.05, color: 0xc9a35d, roughness: 0.6,
      side: THREE.DoubleSide,
    }),
    clay: textured(pbr.clayPBR, 0.03, 0.7),
    stone: new THREE.MeshStandardMaterial({ color: 0x8c7b6b, roughness: 0.9 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0xb07a3a, roughness: 0.3, metalness: 0.9 }),
    teal: glazed(pbr.tealCeramicPBR),
    coral: glazed(pbr.amberCeramicPBR),
    cream: new THREE.MeshPhysicalMaterial({ color: 0xf6ead0, roughness: 0.35, clearcoat: 0.6 }),
    rope: new THREE.MeshStandardMaterial({ color: 0xf2c75c, emissive: 0x8a5a10, emissiveIntensity: 0.4, roughness: 0.4, metalness: 0.5 }),
  };
}

/** Small mesh factory: positioned, shadow-casting. */
export function placeObj(geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
