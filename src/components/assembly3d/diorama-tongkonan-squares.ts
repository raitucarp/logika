import * as THREE from "three";
import { get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createTongkonanMaterials } from "./sculpt-tongkonan-materials";
import { buildYard, makeFloor } from "./sculpt-tongkonan-house";
import {
  FIRST_PANEL_CENTER,
  SECOND_PANEL_CENTER,
  makeCorners,
  makeOverlap,
  makePanel,
} from "./sculpt-tongkonan-panels";
import { makeMeasure } from "./sculpt-tongkonan-ruler";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "tongkonan-squares";
const FLOOR = -0.6;
/** The new floor stands left of centre; Ambe Tandi's measuring bench to its right and a little forward. */
const FLOOR_X = -0.75;
const BENCH = { x: 1.55, z: 0.55 };
/** The yard is drawn at 0.78 of its sculpted size so the floor, the house and the bench all fit a phone. */
const SIZE = 0.78;

/** Labels live in `copy/assembly3d.json` under `parts["tongkonan-squares"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

/** A sculpted spot (x, height above the floor, z) as it lands on the stage, root-local. */
const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x * SIZE, FLOOR + lift * SIZE, z * SIZE);
/** A part shrunk by SIZE inside an unscaled holder, so its handle keeps its usual size above it. */
const sized = (group: THREE.Group) => {
  group.scale.setScalar(SIZE);
  return new THREE.Group().add(group);
};

/**
 * "Diagonal Tongkonan Toraja": carpenters building a tongkonan. Steps: the square floor of side m = 7 on its
 * stilts → carved panel A of side n = 5 in the front-left corner → panel B in the back-right corner → the overlap
 * of side p = 2n − m = 3 (p² = 9) → the two bare corners of side q = m − n = 2 (2q² = 8): 9 and 8 differ by one,
 * as 49 = 7² and 50 = 2·5² do → Ambe Tandi's batten across a panel of side 1, ending between 7/5 and 3/2.
 */
export function buildTongkonanSquaresDiorama(
  root: THREE.Group,
  surface: SharedSurfacePack,
  registerPart: PartRegistrar
) {
  const materials = createTongkonanMaterials(surface);
  const base = new THREE.Group();
  base.position.y = FLOOR;
  base.scale.setScalar(SIZE);
  root.add(base);
  buildYard(base, 0, materials);
  const part = (step: number, group: THREE.Group, spot: THREE.Vector3, out: THREE.Vector3, radius: number) =>
    registerPart(step, labelFor(step), sized(group), spot, out, radius * SIZE);

  part(1, makeFloor(materials), at(FLOOR_X, 0), at(FLOOR_X - 0.6, -0.9, 0.4), 1.2);
  part(
    2,
    makePanel(materials, "a"),
    at(FLOOR_X + FIRST_PANEL_CENTER.x, FIRST_PANEL_CENTER.z),
    at(FLOOR_X + FIRST_PANEL_CENTER.x - 0.4, FIRST_PANEL_CENTER.z - 0.1, 1.0),
    0.8
  );
  part(
    3,
    makePanel(materials, "b"),
    at(FLOOR_X + SECOND_PANEL_CENTER.x, SECOND_PANEL_CENTER.z),
    at(FLOOR_X + SECOND_PANEL_CENTER.x + 0.6, SECOND_PANEL_CENTER.z - 0.5, 1.1),
    0.8
  );
  part(4, makeOverlap(materials), at(FLOOR_X, 0), at(FLOOR_X, 0.3, 1.4), 0.5);
  part(5, makeCorners(materials), at(FLOOR_X, 0), at(FLOOR_X - 0.3, 0.9, 1.0), 1.0);
  part(6, makeMeasure(materials), at(BENCH.x, BENCH.z), at(BENCH.x + 0.4, BENCH.z + 0.6, 0.7), 0.7);
}
