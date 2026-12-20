import * as THREE from "three";
import { forEach, get, map, range } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import { createMillMaterials, makeSackMesh, type MillMaterials } from "./sculpt-mill-materials";
import { makeMillWheel, makeSackRack } from "./sculpt-mill-wheel";
import { makeBakulRow, makeChuteFrame, makeRangeRope } from "./sculpt-mill-baskets";
import { makeParityGate } from "./sculpt-mill-gate";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "rice-mill";
const DECK_TOP = -0.6;
const HALF = 2.5;

/** Labels live in `copy/assembly3d.json` under `parts["rice-mill"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The mill floor: an ulin deck on stilts over the Martapura, with a strip of river and a moored jukung (a trader's tanggui hat and a sack aboard) along the back. */
function buildMillFloor(root: THREE.Group, materials: MillMaterials) {
  const { darkTeak, teak, water, padi } = materials;
  root.add(place(new THREE.BoxGeometry(HALF * 2, 0.3, HALF * 2), darkTeak, 0, DECK_TOP - 0.15, 0));
  const placeDeckBorder = (side: number) => {
    root.add(place(new THREE.BoxGeometry(HALF * 2 + 0.12, 0.08, 0.12), teak, 0, DECK_TOP + 0.02, side * HALF));
    root.add(place(new THREE.BoxGeometry(0.12, 0.08, HALF * 2), teak, side * HALF, DECK_TOP + 0.02, 0));
  };
  forEach([-1, 1], placeDeckBorder);
  const placeIndex = (index: number) =>
    place(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 10), darkTeak, index * 1.2, DECK_TOP - 0.55, HALF - 0.1);
  root.add(...map(range(-2, 3), placeIndex));
  const river = place(new THREE.BoxGeometry(HALF * 2 + 1.6, 0.04, 1.1), water, 0, DECK_TOP - 0.42, -HALF - 0.55);
  const hull = place(
    new THREE.CylinderGeometry(0.16, 0.16, 1.9, 18, 1, false, 0, Math.PI),
    teak,
    0.8,
    DECK_TOP - 0.36,
    -HALF - 0.5
  );
  hull.rotation.set(Math.PI, 0, Math.PI / 2);
  const tanggui = place(new THREE.ConeGeometry(0.3, 0.12, 24), padi, 0.4, DECK_TOP - 0.22, -HALF - 0.5);
  root.add(river, hull, tanggui, makeSackMesh(materials, 1.2, -HALF - 0.5, DECK_TOP - 0.36, 0.9));
}

/**
 * "Kincir Satu Jawaban": a rice mill by the Lok Baintan floating market. Steps: the kincir as a black box →
 * the loft rack of sacks (daerah asal) → the row of bakul (daerah kawan) → one chute per sack (f(x)) →
 * the gold rope round the filled bakul (daerah hasil) → the pintu sorong of a definition by cases.
 */
export function buildRiceMillDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createMillMaterials(surface);
  buildMillFloor(root, materials);

  registerPart(1, labelFor(1), makeMillWheel(materials), at(-1.6, -1.35), at(-2.3, -2.0, 1.0), 0.8);
  registerPart(2, labelFor(2), makeSackRack(materials), at(1.55, -1.4), at(2.3, -2.0, 1.0), 0.8);

  const row = makeBakulRow(materials);
  row.rotation.y = 0.2;
  registerPart(3, labelFor(3), row, at(-1.5, 0.45), at(-2.5, 1.0, 0.9), 0.85);

  registerPart(4, labelFor(4), makeChuteFrame(materials), at(1.55, 0.35), at(2.5, 0.9, 0.9), 0.85);

  const rope = makeRangeRope(materials);
  rope.rotation.y = -0.1;
  registerPart(5, labelFor(5), rope, at(-0.9, 1.75), at(-1.3, 2.7, 0.9), 0.85);

  registerPart(6, labelFor(6), makeParityGate(materials), at(1.15, 1.75), at(1.6, 2.7, 0.9), 0.75);
}
