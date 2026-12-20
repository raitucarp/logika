import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { place } from "./sculpt-coordinate-bridge";
import { woodMaterial } from "./sculpt-coordinate-materials";
import { makePlainMaterial, makeThreadBeams } from "./sculpt-woven-loom";
import { makeDyePots, makeGoldDiagonal, makeTriangleDyes } from "./sculpt-woven-dye";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "woven-mat";
const DECK_TOP = -0.6;
const HALF = 2.45;
/** The mat sits a little back-left so the dye pots fit along the front edge. */
const MATERIAL_X = 0.2;
const MATERIAL_Z = -0.1;

/** Labels live in `copy/assembly3d.json` under `parts["woven-mat"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The weaving pavilion floor: a dark-teak deck on stilts with a rattan border. */
function buildDeck(root: THREE.Group, surface: SharedSurfacePack) {
  const deck = place(
    root,
    new THREE.Mesh(new THREE.BoxGeometry(HALF * 2, 0.3, HALF * 2), woodMaterial(surface.darkTeakPBR)),
    0,
    DECK_TOP - 0.15,
    0
  );
  deck.receiveShadow = true;
  const rim = woodMaterial(surface.rattanPBR, 0xc9a35d);
  const placeDeckBorder = (side: number) => {
    place(
      root,
      new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 0.12, 0.1, 0.12), rim),
      0,
      DECK_TOP + 0.02,
      side * HALF
    );
    place(root, new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, HALF * 2), rim), side * HALF, DECK_TOP + 0.02, 0);
  };
  forEach([-1, 1], placeDeckBorder);
  const stilt = woodMaterial(surface.teakPBR);
  const placeStiltPair = (side: number) => {
    const placeOtherSide = (otherSide: number) =>
      place(
        root,
        new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.5, 14), stilt),
        side * (HALF - 0.2),
        DECK_TOP - 0.5,
        otherSide * (HALF - 0.2)
      );
    return forEach([-1, 1], placeOtherSide);
  };
  forEach([-1, 1], placeStiltPair);
}

/**
 * "Tikar Anyaman Relasi": a weaving pavilion where the mat's rows and columns are the same set A.
 * Steps: thread beams A, A → plain mat A × A → gold diagonal Id_A → coral L above / teal G below →
 * dye pots for ∅, A² and any motif at all.
 */
export function buildWovenMaterialDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  buildDeck(root, surface);

  registerPart(
    1,
    labelFor(1),
    makeThreadBeams(surface),
    at(MATERIAL_X, MATERIAL_Z),
    at(MATERIAL_X - 0.9, MATERIAL_Z - 0.9, 0.9),
    1.2
  );
  registerPart(
    2,
    labelFor(2),
    makePlainMaterial(surface),
    at(MATERIAL_X, MATERIAL_Z),
    at(MATERIAL_X + 0.6, MATERIAL_Z + 0.4, 1.2),
    1.1
  );
  registerPart(
    3,
    labelFor(3),
    makeGoldDiagonal(),
    at(MATERIAL_X, MATERIAL_Z, 0.004),
    at(MATERIAL_X - 1.2, MATERIAL_Z + 1.0, 1.6),
    0.85
  );
  registerPart(
    4,
    labelFor(4),
    makeTriangleDyes(),
    at(MATERIAL_X, MATERIAL_Z, 0.002),
    at(MATERIAL_X + 1.3, MATERIAL_Z - 0.8, 1.9),
    0.95
  );
  registerPart(5, labelFor(5), makeDyePots(surface), at(0.1, 1.95), at(0.4, 2.7, 0.8), 0.75);
}
