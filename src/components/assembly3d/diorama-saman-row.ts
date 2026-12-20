import * as THREE from "three";
import { get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createSamanMaterials, makeRow } from "./sculpt-saman-boards";
import { buildLakeYard, makePengangkat, makeRolledRow } from "./sculpt-saman-setting";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "saman-row";
const DECK_TOP = -0.6;
const HALF = 2.5;

/** Labels live in `copy/assembly3d.json` under `parts["saman-row"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/**
 * "Saf Penari Saman": a village yard by Lake Lut Tawar where functions are rows of kneeling dancers,
 * following the story. Steps: five kerawang mats (the codomain) → h, Rasyid kneels on Ilyas's mat
 * and mat 1 stays empty (neither) → g, Salim is ill and mat 5 stays empty (injective) → mat 5 rolled
 * away, g′ onto its range (the induced surjection) → k, mat 5 is wet and Ilyas and Zaki share
 * (surjective) → f, the night of the performance, the perfect row (bijective).
 */
export function buildSamanRowDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createSamanMaterials(surface);
  buildLakeYard(root, materials, DECK_TOP, HALF);
  const lead = makePengangkat(materials);
  lead.position.copy(at(0, 0.75));
  lead.rotation.y = Math.PI;
  root.add(lead);

  registerPart(1, labelFor(1), makeRow(materials, 5, []), at(-1.3, -1.5), at(-2.0, -2.1, 1.0), 0.9);
  registerPart(2, labelFor(2), makeRow(materials, 5, [1, 1, 2, 3, 4]), at(1.3, -1.5), at(2.0, -2.1, 1.0), 0.9);
  registerPart(3, labelFor(3), makeRow(materials, 5, [0, 1, 2, 3]), at(-1.3, 0), at(-2.2, 0.2, 0.9), 0.9);
  registerPart(4, labelFor(4), makeRolledRow(materials), at(1.3, 0), at(2.2, 0.2, 0.9), 0.9);
  registerPart(5, labelFor(5), makeRow(materials, 4, [0, 1, 1, 2, 3]), at(-1.3, 1.5), at(-2.0, 2.3, 0.9), 0.9);
  registerPart(6, labelFor(6), makeRow(materials, 5, [0, 1, 2, 3, 4], true), at(1.3, 1.5), at(2.0, 2.3, 0.9), 0.9);
}
