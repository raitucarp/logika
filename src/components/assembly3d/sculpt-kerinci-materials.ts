import * as THREE from "three";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { teaNumber } from "@/components/formats/labs/rational-tea";
import type { KerinciPair } from "./sculpt-kerinci-example";

/** Materials of the tea bench: the teak bundle plus garden soil, tea leaves, mountain, glass, china, pegs and cords. */
export interface KerinciMaterials extends BadgeMaterials {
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

const standard = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
const glow = (color: number, intensity = 0.6) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });

export function createKerinciMaterials(surface: SharedSurfacePack): KerinciMaterials {
  return {
    ...createBadgeMaterials(surface),
    soil: standard(0x9a7650, 0.95),
    bush: standard(0x5f8f3e, 0.9),
    bushDark: standard(0x4a7432, 0.9),
    mountain: standard(0x8aa0b4, 1),
    board: standard(0xe9dcbc, 0.8),
    peg: standard(0x6b4a2e, 0.6),
    pegGold: glow(0xe6b84a, 0.5),
    forbid: glow(0xd2452e, 0.35),
    cordGold: glow(0xe6be5c, 0.7),
    glass: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.08,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    china: standard(0xf6f0e2, 0.35),
    pot: standard(0x7a3b22, 0.45),
  };
}

/** Tea the colour of blend p (its ratio of leaves to water). */
export const teaMaterial = (pair: KerinciPair) =>
  new THREE.MeshStandardMaterial({
    color: teaNumber(pair),
    roughness: 0.25,
    emissive: teaNumber(pair),
    emissiveIntensity: 0.1,
  });
