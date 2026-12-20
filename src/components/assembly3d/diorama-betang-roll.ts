import * as THREE from "three";
import { forEach, get, map, range } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import {
  BASE_Y,
  FLOOR_Y,
  HALF_LENGTH,
  WALL_Z,
  anchored,
  createBetangMaterials,
  type BetangMaterials,
} from "./sculpt-betang-materials";
import { makeBetangFrame, makeBilikRow } from "./sculpt-betang-house";
import { makeStairHead } from "./sculpt-betang-stair";
import { LAMP_Y, RUN_Y, RUN_Z, makeHopTrail, makeTurnLamps } from "./sculpt-betang-path";
import { makeKnotRopes } from "./sculpt-betang-ropes";
import assembly3dCopy from "@/data/copy/assembly3d.json";

interface AddRootInput {
  x: number;
  z: number;
  height: number;
}

const VARIANT = "betang-roll";

/** Labels live in `copy/assembly3d.json` under `parts["betang-roll"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const pointAt = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const describeGrassClump = (index: number) => ({
  x: -2.6 + index * 0.72,
  z: 1.25 + (index % 3) * 0.08,
  height: 0.16 + (index % 2) * 0.05,
});

/** The bank of the Kahayan under the house, the brown river along its front, and a few clumps of grass. */
function buildBank(root: THREE.Group, materials: BetangMaterials) {
  const { bank, river, darkTeak } = materials;
  root.add(place(new THREE.BoxGeometry(HALF_LENGTH * 2 + 0.5, 0.3, 2.9), bank, 0, BASE_Y - 0.15, 0.05));
  root.add(place(new THREE.BoxGeometry(HALF_LENGTH * 2 + 0.5, 0.26, 0.9), river, 0, BASE_Y - 0.17, 1.95));
  root.add(place(new THREE.BoxGeometry(HALF_LENGTH * 2 + 0.7, 0.36, 3.9), darkTeak, 0, BASE_Y - 0.33, 0.45));
  const grass = new THREE.MeshStandardMaterial({ color: 0x4f6b2f, roughness: 0.9 });
  const addRoot = ({ x, z, height }: AddRootInput) =>
    root.add(place(new THREE.ConeGeometry(0.06, height, 6), grass, x, BASE_Y + height / 2, z));
  forEach(map(range(8), describeGrassClump), addRoot);
}

/**
 * "Panggilan Bilik Betang": a Dayak Ngaju longhouse on the Kahayan whose row of family rooms runs on without
 * end, doors numbered both ways from the staircase. Steps: the frame on its ironwood stilts → the row of
 * bilik doors (ℤ, both wings) → the staircase at door 0 with Tambi Ruhui → Tingang's hops 0, 1, −1, 2, −2, …
 * → a lamp and a finite turn over every door (f is surjective) → the knotted rope without repetitions (a bijection).
 */
export function buildBetangRollDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createBetangMaterials(surface);
  buildBank(root, materials);

  const frameAt = pointAt(0, FLOOR_Y, -0.1);
  registerPart(
    1,
    labelFor(1),
    anchored(makeBetangFrame(materials), frameAt),
    frameAt,
    pointAt(0, FLOOR_Y + 1.6, -0.6),
    1.2
  );

  const rowAt = pointAt(0, FLOOR_Y + 0.25, WALL_Z);
  registerPart(2, labelFor(2), anchored(makeBilikRow(materials), rowAt), rowAt, pointAt(0, FLOOR_Y + 1.2, 1.4), 0.9);

  const stairAt = pointAt(-0.2, FLOOR_Y - 0.25, 0.8);
  registerPart(
    3,
    labelFor(3),
    anchored(makeStairHead(materials), stairAt),
    stairAt,
    pointAt(-1.4, FLOOR_Y + 0.6, 2.2),
    0.5
  );

  const hopAt = pointAt(0, RUN_Y + 0.2, RUN_Z);
  registerPart(4, labelFor(4), anchored(makeHopTrail(materials), hopAt), hopAt, pointAt(0.4, RUN_Y + 1.6, 1.0), 0.7);

  const lampAt = pointAt(0, LAMP_Y + 0.08, WALL_Z + 0.04);
  registerPart(5, labelFor(5), anchored(makeTurnLamps(materials), lampAt), lampAt, pointAt(0, LAMP_Y + 1.5, 0.6), 0.6);

  const ropes = makeKnotRopes(materials);
  ropes.rotation.y = -0.45;
  registerPart(6, labelFor(6), ropes, pointAt(2.25, BASE_Y, 1.15), pointAt(3.2, BASE_Y + 1.0, 2.0), 0.45);
}
