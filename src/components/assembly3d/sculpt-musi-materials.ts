import * as THREE from "three";
import type { SharedSurfacePack } from "./types";
import { createMuncarMaterials } from "./sculpt-muncar-materials";
import { createRiverMaterials } from "@/components/formats/labs/arithmetization-river-props";

const standard = (color: number, roughness = 0.7, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

/**
 * Materials of the Musi diorama: the lab's river and raft materials, the people and teak of the shared bundle, and
 * the coffee stall's zinc roof, cups, coffee and pempek.
 */
export function createMusiMaterials(surface: SharedSurfacePack) {
  const people = createMuncarMaterials(surface);
  const { teak, darkTeak } = people;
  return {
    ...createRiverMaterials(),
    people,
    teak,
    darkTeak,
    zinc: standard(0xa7adb0, 0.45, 0.5),
    cup: standard(0xf6f0e2, 0.35),
    coffee: standard(0x3b2414, 0.3),
    pempek: standard(0xd9b77a, 0.8),
    cuko: standard(0x4a2a14, 0.3),
    bench: standard(0x8a5a32, 0.7),
    tealShirt: standard(0x2f8f8a, 0.8),
  };
}

export type MusiMaterials = ReturnType<typeof createMusiMaterials>;
