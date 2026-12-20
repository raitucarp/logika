import * as THREE from "three";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { createCeramicSurface } from "./surface-ceramic-water";
import { place } from "./sculpt-mirror-shelf";
import type { SharedSurfacePack } from "./types";

/** Height of a house's roof peak above its base; kin ropes start here. */
export const RIDGE = 0.86;

export interface KinMaterials extends BadgeMaterials {
  readonly stone: THREE.MeshStandardMaterial;
  readonly plank: THREE.MeshStandardMaterial;
  readonly thatch: THREE.MeshStandardMaterial;
  readonly grass: THREE.MeshStandardMaterial;
  /** The three ikat dyes of the woe: indigo (nila), noni red (mengkudu), turmeric (kunyit). */
  readonly ikatNila: THREE.MeshPhysicalMaterial;
  readonly ikatMengkudu: THREE.MeshPhysicalMaterial;
  readonly ikatKunyit: THREE.MeshPhysicalMaterial;
}

/** Hand-woven ikat: striped canvas texture with a soft sheen. */
const ikat = (base: string, stripe: string) => {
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

/** The market materials of the previous diorama plus volcanic stone, dark planks, alang-alang thatch and ikat. */
export function createKinMaterials(surface: SharedSurfacePack): KinMaterials {
  return {
    ...createBadgeMaterials(surface),
    stone: new THREE.MeshStandardMaterial({ color: 0x7d7264, roughness: 0.95 }),
    plank: new THREE.MeshStandardMaterial({ color: 0x5a3b22, roughness: 0.7 }),
    thatch: new THREE.MeshStandardMaterial({ color: 0x9c7b45, roughness: 1 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x5b8a3f, roughness: 0.9 }),
    ikatNila: ikat("#3b4aa8", "#c9d0f5"),
    ikatMengkudu: ikat("#b8402b", "#f3c27a"),
    ikatKunyit: ikat("#d9a22a", "#fff1b8"),
  };
}

/**
 * A Ngada sa'o: a footing of volcanic stone, a front platform, dark plank walls banded with the woe's ikat
 * (plus a cloth over the door), a tall steep alang-alang roof and a small carved finial.
 */
export function makeKinHouse(materials: KinMaterials, woe: THREE.Material) {
  const { stone, teak, plank, thatch } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.BoxGeometry(0.42, 0.08, 0.36), stone, 0, 0.04, 0));
  group.add(place(new THREE.BoxGeometry(0.3, 0.03, 0.08), teak, 0, 0.095, 0.17));
  group.add(place(new THREE.BoxGeometry(0.32, 0.17, 0.24), plank, 0, 0.165, 0));
  group.add(place(new THREE.BoxGeometry(0.335, 0.04, 0.255), woe, 0, 0.225, 0));
  group.add(place(new THREE.BoxGeometry(0.09, 0.11, 0.01), woe, 0, 0.15, 0.125));
  const roof = place(new THREE.ConeGeometry(0.3, 0.58, 4), thatch, 0, 0.535, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.82);
  group.add(roof, place(new THREE.ConeGeometry(0.028, 0.1, 8), plank, 0, RIDGE - 0.02, 0));
  return group;
}

/** A stone terrace slab the pieces of one step stand on. */
export const makeKinPallet = ({ stone }: KinMaterials, width: number, depth: number) =>
  place(new THREE.BoxGeometry(width, 0.05, depth), stone, 0, 0.025, 0);
