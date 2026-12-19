import * as THREE from "three";
import { forEach, get, map, range } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import { BASE_Y, FLOOR_Y, HALF_LEN, WALL_Z, anchored, createBetangMats, type BetangMats } from "./sculpt-betang-mats";
import { makeBetangFrame, makeBilikRow } from "./sculpt-betang-house";
import { makeStairHead } from "./sculpt-betang-stair";
import { LAMP_Y, RUN_Y, RUN_Z, makeHopTrail, makeTurnLamps } from "./sculpt-betang-path";
import { makeKnotRopes } from "./sculpt-betang-ropes";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "betang-roll";

/** Labels live in `copy/assembly3d.json` under `parts["betang-roll"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** The bank of the Kahayan under the house, the brown river along its front, and a few clumps of grass. */
function buildBank(root: THREE.Group, mats: BetangMats) {
  const { bank, river, darkTeak } = mats;
  root.add(place(new THREE.BoxGeometry(HALF_LEN * 2 + 0.5, 0.3, 2.9), bank, 0, BASE_Y - 0.15, 0.05));
  root.add(place(new THREE.BoxGeometry(HALF_LEN * 2 + 0.5, 0.26, 0.9), river, 0, BASE_Y - 0.17, 1.95));
  root.add(place(new THREE.BoxGeometry(HALF_LEN * 2 + 0.7, 0.36, 3.9), darkTeak, 0, BASE_Y - 0.33, 0.45));
  const grass = new THREE.MeshStandardMaterial({ color: 0x4f6b2f, roughness: 0.9 });
  forEach(
    map(range(8), (k) => ({ x: -2.6 + k * 0.72, z: 1.25 + (k % 3) * 0.08, h: 0.16 + (k % 2) * 0.05 })),
    ({ x, z, h }) => root.add(place(new THREE.ConeGeometry(0.06, h, 6), grass, x, BASE_Y + h / 2, z))
  );
}

/**
 * "Panggilan Bilik Betang": a Dayak Ngaju longhouse on the Kahayan whose row of family rooms runs on without
 * end, doors numbered both ways from the staircase. Steps: the frame on its ironwood stilts → the row of
 * bilik doors (ℤ, both wings) → the staircase at door 0 with Tambi Ruhui → Tingang's hops 0, 1, −1, 2, −2, …
 * → a lamp and a finite turn over every door (f is surjective) → the knotted rope without repetitions (a bijection).
 */
export function buildBetangRollDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createBetangMats(pbr);
  buildBank(root, mats);

  const frameAt = v(0, FLOOR_Y, -0.1);
  registerPart(1, labelFor(1), anchored(makeBetangFrame(mats), frameAt), frameAt, v(0, FLOOR_Y + 1.6, -0.6), 1.2);

  const rowAt = v(0, FLOOR_Y + 0.25, WALL_Z);
  registerPart(2, labelFor(2), anchored(makeBilikRow(mats), rowAt), rowAt, v(0, FLOOR_Y + 1.2, 1.4), 0.9);

  const stairAt = v(-0.2, FLOOR_Y - 0.25, 0.8);
  registerPart(3, labelFor(3), anchored(makeStairHead(mats), stairAt), stairAt, v(-1.4, FLOOR_Y + 0.6, 2.2), 0.5);

  const hopAt = v(0, RUN_Y + 0.2, RUN_Z);
  registerPart(4, labelFor(4), anchored(makeHopTrail(mats), hopAt), hopAt, v(0.4, RUN_Y + 1.6, 1.0), 0.7);

  const lampAt = v(0, LAMP_Y + 0.08, WALL_Z + 0.04);
  registerPart(5, labelFor(5), anchored(makeTurnLamps(mats), lampAt), lampAt, v(0, LAMP_Y + 1.5, 0.6), 0.6);

  const ropes = makeKnotRopes(mats);
  ropes.rotation.y = -0.45;
  registerPart(6, labelFor(6), ropes, v(2.25, BASE_Y, 1.15), v(3.2, BASE_Y + 1.0, 2.0), 0.45);
}
