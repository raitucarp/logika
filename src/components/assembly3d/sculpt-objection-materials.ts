import * as THREE from "three";
import { grainOf } from "./surface-textures";
import type { SurfaceTextureSet, SharedSurfacePack } from "./types";

export interface ObjectionMaterials {
  readonly teak: THREE.MeshStandardMaterial;
  readonly darkTeak: THREE.MeshStandardMaterial;
  readonly rattan: THREE.MeshStandardMaterial;
  readonly clay: THREE.MeshStandardMaterial;
  readonly stone: THREE.MeshStandardMaterial;
  readonly gold: THREE.MeshStandardMaterial;
  readonly bronze: THREE.MeshStandardMaterial;
  readonly teal: THREE.MeshPhysicalMaterial;
  readonly coral: THREE.MeshPhysicalMaterial;
  readonly cream: THREE.MeshPhysicalMaterial;
  readonly rope: THREE.MeshStandardMaterial;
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

/** One material bundle for the "Pendapa Tiga Keberatan" stage, built from the shared PBR pack. */
export function createObjectionMaterials(surface: SharedSurfacePack): ObjectionMaterials {
  return {
    teak: textured(surface.teakPBR, 0.04, 0.55),
    darkTeak: textured(surface.darkTeakPBR, 0.045, 0.6),
    rattan: new THREE.MeshStandardMaterial({
      ...grainOf(surface.rattanPBR),
      bumpScale: 0.05,
      color: 0xc9a35d,
      roughness: 0.6,
      side: THREE.DoubleSide,
    }),
    clay: textured(surface.clayPBR, 0.03, 0.7),
    stone: new THREE.MeshStandardMaterial({ color: 0x8c7b6b, roughness: 0.9 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.22, metalness: 0.85 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0xb07a3a, roughness: 0.3, metalness: 0.9 }),
    teal: glazed(surface.tealCeramicPBR),
    coral: glazed(surface.amberCeramicPBR),
    cream: new THREE.MeshPhysicalMaterial({ color: 0xf6ead0, roughness: 0.35, clearcoat: 0.6 }),
    rope: new THREE.MeshStandardMaterial({
      color: 0xf2c75c,
      emissive: 0x8a5a10,
      emissiveIntensity: 0.4,
      roughness: 0.4,
      metalness: 0.5,
    }),
  };
}

/** Small mesh factory: positioned, shadow-casting. */
export function placeObject(geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
