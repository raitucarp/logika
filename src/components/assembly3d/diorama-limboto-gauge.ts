import * as THREE from "three";
import { get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createLimbotoMaterials } from "./sculpt-limboto-materials";
import { makeFlood, makeGaugePost, makeRibbons } from "./sculpt-limboto-post";
import { makeBoundHouse } from "./sculpt-limboto-house";
import { makeKeramba } from "./sculpt-limboto-keramba";
import { buildLake, makeMirror } from "./sculpt-limboto-lake";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "limboto-gauge";
const FLOOR = -0.6;
/** The post stands in the middle of the shallows; Om Ilyas's house behind it on the left, Arfan's keramba in front on the right. */
const HOUSE = { x: -1.35, z: -0.75 };
const KERAMBA = { x: 1.3, z: 0.55 };

/** Labels live in `copy/assembly3d.json` under `parts["limboto-gauge"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, FLOOR + lift, z);

/**
 * "Tiang Muka Air Limboto": the water gauge of Lake Limboto. Steps: the post with a notch at every quarter (the
 * fractions ℚ) → the great flood up to √2, every covered notch glowing (the cut {p : p² < 2 or p < 0}) → Om
 * Ilyas's ribbons at 3/4 and 4/3, whose union with the great flood is the great flood (λ = ⋃S) → the stilt house
 * whose floor at tanda 2 no flood has reached (an upper bound) → Arfan's keramba with its adding pole,
 * 1/2 + 1/3 = 5/6 → the mirror at tanda nol, which turns the level 1/2 into −1/2 (−α).
 */
export function buildLimbotoGaugeDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createLimbotoMaterials(surface);
  buildLake(root, FLOOR, materials);

  registerPart(1, labelFor(1), makeGaugePost(materials), at(0, 0), at(-0.7, 0.4, 0.5), 0.6);
  registerPart(2, labelFor(2), makeFlood(materials), at(0, 0), at(0.1, 0.9, 1.0), 0.6);
  registerPart(3, labelFor(3), makeRibbons(materials), at(0, 0), at(0.8, 0.6, 0.6), 0.5);
  registerPart(
    4,
    labelFor(4),
    makeBoundHouse(materials, new THREE.Vector3(-HOUSE.x, 0, -HOUSE.z)),
    at(HOUSE.x, HOUSE.z),
    at(HOUSE.x - 0.6, HOUSE.z - 0.5, 0.6),
    0.7
  );
  registerPart(
    5,
    labelFor(5),
    makeKeramba(materials),
    at(KERAMBA.x, KERAMBA.z),
    at(KERAMBA.x + 0.5, KERAMBA.z + 0.6, 0.6),
    0.6
  );
  registerPart(6, labelFor(6), makeMirror(materials), at(0, 0), at(0.6, -0.5, 0.8), 0.45);
}
