import * as THREE from "three";
import { makeScreenLabel } from "./zig-three-fit";
import { box, carvedTexture, standard, type BenchKey } from "./real-line-bench-props";
import { addAll } from "@/lib/three-add";

/** What the bench shows: floor m, panels n, ruler marked every 1/d (batten between a/d and (a+1)/d), and tag texts. */
export interface BenchSpecification {
  readonly floorSide: number;
  readonly panelSide: number;
  readonly denominator: number;
  readonly numerator: number;
  readonly tags: {
    floor: string;
    panel: string;
    overlap: string;
    corner: string;
    side: string;
    low: string;
    high: string;
  };
}

export interface BenchRig {
  readonly targets: THREE.Mesh[];
  readonly glow: Record<BenchKey, THREE.MeshStandardMaterial[]>;
  readonly labels: THREE.Sprite[];
  /** Box (root frame) round everything that must stay in view. */
  readonly bounds: THREE.Box3;
  /** The two panels, lowered into place after a rebuild. */
  readonly drops: THREE.Group[];
}

/** The floor is F wide, centred at x = FX. */
export const FLOOR_WIDTH = 2.4;

export const HALF = FLOOR_WIDTH / 2;

export const label = (text: string) => makeScreenLabel(text, "#fbf3e2", "#3b2414");

/** One carved panel of side w at (x, z), in its own group so it can be lowered in. */
export function panel(width: number, x: number, z: number, y: number, ground: string, accent: string, key: BenchKey) {
  const material = standard(0xffffff, { map: carvedTexture(ground, accent) });
  const mesh = box(width, 0.05, width, material, x, y, z);
  mesh.userData.key = key;
  return { group: addAll(new THREE.Group(), mesh), mesh, material };
}
