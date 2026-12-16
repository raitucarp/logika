import * as THREE from "three";
import { get } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { createKerinciMats } from "./sculpt-kerinci-mats";
import { BENCH_H, buildGarden, makeBench } from "./sculpt-kerinci-garden";
import { makePegboard } from "./sculpt-kerinci-board";
import { makeClassRack, makeKettle, makeWholePlank } from "./sculpt-kerinci-glasses";
import { LIGHT_CLASS, STRONG_CLASS } from "./sculpt-kerinci-example";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "kerinci-blend";
const FLOOR = -0.6;
const BENCH_Z = 0.1;

/** Labels live in `copy/assembly3d.json` under `parts["kerinci-blend"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, FLOOR + lift, z);

/**
 * "Racikan Teh Kerinci": Nek Saniah's tea bench in the gardens of Kayu Aro, under Gunung Kerinci. Steps: the teak
 * bench → the pegboard of pairs ⟨a, b⟩ with the row b = 0 painted red and the class [3, 2] gilded along one cord
 * through the origin → the rack of [3, 2] (⟨3, 2⟩, ⟨6, 4⟩, ⟨9, 6⟩, all one colour) → the rack of [1, 2] → the
 * kettle of the double tea [1, 2] + [1, 3] = [5, 6] with the cup of [3, 2] × [2, 3] = [6, 6] → the plank of the
 * integers poured as [i, 1].
 */
export function buildKerinciBlendDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createKerinciMats(pbr);
  buildGarden(root, mats, FLOOR);

  registerPart(1, labelFor(1), makeBench(mats), at(0, BENCH_Z), at(0.3, BENCH_Z + 0.6, 0.3), 1.1);
  registerPart(2, labelFor(2), makePegboard(mats), at(0, -0.95), at(-0.5, -1.2, 0.35), 0.9);
  registerPart(3, labelFor(3), makeClassRack(mats, STRONG_CLASS), at(-0.85, 0.15, BENCH_H), at(-0.9, 0.3, BENCH_H + 0.8), 0.5);
  registerPart(4, labelFor(4), makeClassRack(mats, LIGHT_CLASS), at(0.3, 0.15, BENCH_H), at(0.6, 1.0, BENCH_H + 0.8), 0.5);
  registerPart(5, labelFor(5), makeKettle(mats), at(1.15, -0.05, BENCH_H), at(1.9, 0.6, BENCH_H + 0.6), 0.4);
  registerPart(6, labelFor(6), makeWholePlank(mats), at(-0.5, 0.55, BENCH_H), at(-0.3, 1.0, BENCH_H + 0.6), 0.45);
}
