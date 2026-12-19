import * as THREE from "three";
import type { SharedPBRPack } from "./types";
import { createMuncarMats } from "./sculpt-muncar-mats";
import { createRiverMats } from "@/components/formats/labs/arf-river-props";

const std = (color: number, roughness = 0.7, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

/**
 * Materials of the Musi diorama: the lab's river and raft materials, the people and teak of the shared bundle, and
 * the coffee stall's zinc roof, cups, coffee and pempek.
 */
export function createMusiMats(pbr: SharedPBRPack) {
  const people = createMuncarMats(pbr);
  const { teak, darkTeak } = people;
  return {
    ...createRiverMats(),
    people,
    teak,
    darkTeak,
    zinc: std(0xa7adb0, 0.45, 0.5),
    cup: std(0xf6f0e2, 0.35),
    coffee: std(0x3b2414, 0.3),
    pempek: std(0xd9b77a, 0.8),
    cuko: std(0x4a2a14, 0.3),
    bench: std(0x8a5a32, 0.7),
    tealShirt: std(0x2f8f8a, 0.8),
  };
}

export type MusiMats = ReturnType<typeof createMusiMats>;
