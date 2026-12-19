import * as THREE from "three";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import { teaNum } from "@/components/formats/labs/rat-tea";
import type { KerinciPair } from "./sculpt-kerinci-example";

/** Materials of the tea bench: the teak bundle plus garden soil, tea leaves, mountain, glass, china, pegs and cords. */
export interface KerinciMats extends BadgeMats {
  readonly soil: THREE.MeshStandardMaterial;
  readonly bush: THREE.MeshStandardMaterial;
  readonly bushDark: THREE.MeshStandardMaterial;
  readonly mountain: THREE.MeshStandardMaterial;
  readonly board: THREE.MeshStandardMaterial;
  readonly peg: THREE.MeshStandardMaterial;
  readonly pegGold: THREE.MeshStandardMaterial;
  readonly forbid: THREE.MeshStandardMaterial;
  readonly cordGold: THREE.MeshStandardMaterial;
  readonly glass: THREE.MeshStandardMaterial;
  readonly china: THREE.MeshStandardMaterial;
  readonly pot: THREE.MeshStandardMaterial;
}

const std = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
const glow = (color: number, k = 0.6) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.4 });

export function createKerinciMats(pbr: SharedPBRPack): KerinciMats {
  return {
    ...createBadgeMats(pbr),
    soil: std(0x9a7650, 0.95),
    bush: std(0x5f8f3e, 0.9),
    bushDark: std(0x4a7432, 0.9),
    mountain: std(0x8aa0b4, 1),
    board: std(0xe9dcbc, 0.8),
    peg: std(0x6b4a2e, 0.6),
    pegGold: glow(0xe6b84a, 0.5),
    forbid: glow(0xd2452e, 0.35),
    cordGold: glow(0xe6be5c, 0.7),
    glass: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }),
    china: std(0xf6f0e2, 0.35),
    pot: std(0x7a3b22, 0.45),
  };
}

/** Tea the colour of blend p (its ratio of leaves to water). */
export const teaMat = (p: KerinciPair) => new THREE.MeshStandardMaterial({ color: teaNum(p), roughness: 0.25, emissive: teaNum(p), emissiveIntensity: 0.1 });
