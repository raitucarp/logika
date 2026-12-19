import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { place, woodMat } from "./sculpt-coordinate-bridge";
import { makePlainMat, makeThreadBeams } from "./sculpt-woven-loom";
import { makeDyePots, makeGoldDiagonal, makeTriangleDyes } from "./sculpt-woven-dye";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "woven-mat";
const DECK_TOP = -0.6;
const HALF = 2.45;
/** The mat sits a little back-left so the dye pots fit along the front edge. */
const MAT_X = 0.2;
const MAT_Z = -0.1;

/** Labels live in `copy/assembly3d.json` under `parts["woven-mat"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The weaving pavilion floor: a dark-teak deck on stilts with a rattan border. */
function buildDeck(root: THREE.Group, pbr: SharedPBRPack) {
  const deck = place(root, new THREE.Mesh(new THREE.BoxGeometry(HALF * 2, 0.3, HALF * 2), woodMat(pbr.darkTeakPBR)), 0, DECK_TOP - 0.15, 0);
  deck.receiveShadow = true;
  const rim = woodMat(pbr.rattanPBR, 0xc9a35d);
  forEach([-1, 1], (side) => {
    place(root, new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 0.12, 0.1, 0.12), rim), 0, DECK_TOP + 0.02, side * HALF);
    place(root, new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, HALF * 2), rim), side * HALF, DECK_TOP + 0.02, 0);
  });
  const stilt = woodMat(pbr.teakPBR);
  forEach([-1, 1], (sx) =>
    forEach([-1, 1], (sz) =>
      place(root, new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.5, 14), stilt), sx * (HALF - 0.2), DECK_TOP - 0.5, sz * (HALF - 0.2))
    )
  );
}

/**
 * "Tikar Anyaman Relasi": a weaving pavilion where the mat's rows and columns are the same set A.
 * Steps: thread beams A, A → plain mat A × A → gold diagonal Id_A → coral L above / teal G below →
 * dye pots for ∅, A² and any motif at all.
 */
export function buildWovenMatDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  buildDeck(root, pbr);

  registerPart(1, labelFor(1), makeThreadBeams(pbr), at(MAT_X, MAT_Z), at(MAT_X - 0.9, MAT_Z - 0.9, 0.9), 1.2);
  registerPart(2, labelFor(2), makePlainMat(pbr), at(MAT_X, MAT_Z), at(MAT_X + 0.6, MAT_Z + 0.4, 1.2), 1.1);
  registerPart(3, labelFor(3), makeGoldDiagonal(), at(MAT_X, MAT_Z, 0.004), at(MAT_X - 1.2, MAT_Z + 1.0, 1.6), 0.85);
  registerPart(4, labelFor(4), makeTriangleDyes(), at(MAT_X, MAT_Z, 0.002), at(MAT_X + 1.3, MAT_Z - 0.8, 1.9), 0.95);
  registerPart(5, labelFor(5), makeDyePots(pbr), at(0.1, 1.95), at(0.4, 2.7, 0.8), 0.75);
}
