import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { SONGS } from "./sculpt-kolintang-example";
import { BACK_Z, OMA_Y, OMA_Z, createKolintangMaterials, rowY } from "./sculpt-kolintang-materials";
import { makeKolintangBars, makeKolintangStand, makeStrikeFaces } from "./sculpt-kolintang-stand";
import { makeDiagonalGlow } from "./sculpt-kolintang-glow";
import { buildSanggar, makeMalletsAndSlate, makeOmaRow } from "./sculpt-kolintang-oma";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "kolintang-rows";
const FLOOR = -0.6;
const HALF = 2.5;
/** Where the stand's front row sits on the floor. */
const STAND_Z = 0.3;

/** Labels live in `copy/assembly3d.json` under `parts["kolintang-rows"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, FLOOR + lift, z);

/** Pieces built in stand coordinates are re-centred on an anchor, so each part has its own socket and handle. */
function anchored(group: THREE.Group, anchor: THREE.Vector3) {
  const recenterChild = ({ position }: THREE.Object3D) => position.sub(anchor);
  forEach(group.children, recenterChild);
  return group;
}

/** World position of a point given in stand coordinates. */
const onStand = ({ x, z, y }: THREE.Vector3) => at(x, STAND_Z + z, y);

/**
 * "Nada Diagonal Kolintang": Oma Tine's sanggar in Tomohon, where a tiered kolintang is Rio's songbook laid
 * out in wood, one row of bars per "lagu ketuk", strike (1) or rest (0) on beat 1, 2, 3, …. Steps: the tiered
 * stand of troughs → the bars → Rio's songs as light faces on struck bars → the gold diagonal s_n(n) → Oma's
 * row in front playing 1 − s_n(n) → her mallets and the slate with Z̄ = {n : n ∉ Z_n}.
 */
export function buildKolintangRowsDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createKolintangMaterials(surface);
  buildSanggar(root, materials, FLOOR, HALF);

  const mid = new THREE.Vector3(0, rowY(SONGS / 2), BACK_Z / 2);
  registerPart(1, labelFor(1), makeKolintangStand(materials), at(0, STAND_Z), at(-1.0, STAND_Z - 1.2, 0.2), 1.1);
  registerPart(
    2,
    labelFor(2),
    anchored(makeKolintangBars(materials), mid),
    onStand(mid),
    onStand(mid).add(new THREE.Vector3(0.2, 0.6, 1.0)),
    0.9
  );
  registerPart(
    3,
    labelFor(3),
    anchored(makeStrikeFaces(materials), mid),
    onStand(mid),
    onStand(mid).add(new THREE.Vector3(-1.4, 0.4, 0.8)),
    0.7
  );
  const diagonal = new THREE.Vector3(0, rowY(SONGS / 2) + 0.04, BACK_Z / 2);
  registerPart(
    4,
    labelFor(4),
    anchored(makeDiagonalGlow(materials), diagonal),
    onStand(diagonal),
    onStand(diagonal).add(new THREE.Vector3(1.5, 0.5, 0.6)),
    0.6
  );
  const oma = new THREE.Vector3(0, OMA_Y, OMA_Z);
  registerPart(
    5,
    labelFor(5),
    anchored(makeOmaRow(materials), new THREE.Vector3(0, 0, OMA_Z)),
    onStand(new THREE.Vector3(0, 0, OMA_Z)),
    onStand(oma).add(new THREE.Vector3(0, 0.3, 1.0)),
    0.8
  );

  const slate = makeMalletsAndSlate(materials);
  slate.rotation.y = -0.35;
  registerPart(6, labelFor(6), slate, at(1.75, STAND_Z + 0.9), at(1.9, STAND_Z + 1.6, 0.9), 0.5);
}
