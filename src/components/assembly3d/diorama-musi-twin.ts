import * as THREE from "three";
import { get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createMusiMaterials } from "./sculpt-musi-materials";
import { buildMusiBase, makeKedai } from "./sculpt-musi-bank";
import { POSTS_AT, makeRaft, makeTwinCargo, makeWaterline, makeZeroPosts } from "./sculpt-musi-rafts";
import { GAUGE, ILIR, KEDAI, ULU, WATER } from "./sculpt-musi-example";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "musi-twin";
const FLOOR = -0.6;
/** The river scene is drawn at 0.76 of its sculpted size so the stall and both rafts stay in frame on a phone. */
const SIZE = 0.76;

/** Labels live in `copy/assembly3d.json` under `parts["musi-twin"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

/** A sculpted spot (x, height above the floor, z) as it lands on the stage, root-local. */
const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x * SIZE, FLOOR + lift * SIZE, z * SIZE);
/** A part shrunk by SIZE inside an unscaled holder, so its handle keeps its usual size above it. */
const sized = (group: THREE.Group) => {
  group.scale.setScalar(SIZE);
  return new THREE.Group().add(group);
};

/**
 * "Kedai Tepian Musi": the coffee stall on the bank of the Musi near the Ampera bridge. Steps: the stall with Pak
 * Kemas, Ayu and Mang Dullah → Tukang Ulu's bamboo raft house (ordinary pairs) → Tukang Ilir's timber-log raft
 * house (mirrored pairs ‖a, b‖) → the same cargo on both → the gauge and the gold rope: both ride two units deep →
 * three mooring posts for the three zeros 0, 0_ℤ, 0_ℚ, banded once per brace they hide.
 */
export function buildMusiTwinDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createMusiMaterials(surface);
  const base = new THREE.Group();
  base.position.y = FLOOR;
  base.scale.setScalar(SIZE);
  root.add(base);
  buildMusiBase(base, materials, 0);
  const part = (step: number, group: THREE.Group, spot: THREE.Vector3, out: THREE.Vector3, radius: number) =>
    registerPart(step, labelFor(step), sized(group), spot, out, radius * SIZE);

  part(1, makeKedai(materials), at(KEDAI.x, KEDAI.z, 0.16), at(KEDAI.x + 0.2, KEDAI.z - 0.5, 1.0), 0.8);
  part(2, makeRaft(materials, "ulu"), at(ULU.x, ULU.z, WATER), at(ULU.x - 0.2, ULU.z - 0.4, 1.2), 0.7);
  part(3, makeRaft(materials, "ilir"), at(ILIR.x, ILIR.z, WATER), at(ILIR.x - 0.3, ILIR.z - 0.15, 1.2), 0.7);
  const mid = (ULU.x + ILIR.x) / 2;
  part(4, makeTwinCargo(materials), at(mid, ULU.z, WATER), at(mid, ULU.z + 0.4, 1.4), 0.6);
  part(5, makeWaterline(materials), at(GAUGE.x, GAUGE.z, WATER), at(GAUGE.x, GAUGE.z + 0.8, 1.0), 0.5);
  part(6, makeZeroPosts(materials), at(POSTS_AT.x, POSTS_AT.z, WATER), at(POSTS_AT.x, POSTS_AT.z + 0.7, 0.9), 0.6);
}
