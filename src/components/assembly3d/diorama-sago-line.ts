import * as THREE from "three";
import { forEach, get, map, range } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import { createSagoMaterials, type SagoMaterials } from "./sculpt-sago-materials";
import { CHAIN_SPOTS, makeBelangaHearth, makeLogRack, makePalungRow } from "./sculpt-sago-chain";
import { makeRopeRecord } from "./sculpt-sago-record";
import { makeTwoFamilies, makeTwoMaterials } from "./sculpt-sago-feast";
import assembly3dCopy from "@/data/copy/assembly3d.json";

type Index = 0 | 1 | 2;

const VARIANT = "sago-line";
const DECK_TOP = -0.6;
const HALF = 2.5;

/** Labels live in `copy/assembly3d.json` under `parts["sago-line"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The kitchen deck of a stilt house on Lake Sentani: plank floor on posts in the water, a rail, green hills across the lake. */
function buildDeck(root: THREE.Group, materials: SagoMaterials) {
  const { teak, darkTeak, bark, lake: lakeMaterial, bamboo, hill } = materials;
  root.add(place(new THREE.BoxGeometry(HALF * 2, 0.2, HALF * 2), teak, 0, DECK_TOP - 0.1, 0));
  const placePlankSeam = (index: number) =>
    root.add(place(new THREE.BoxGeometry(0.02, 0.005, HALF * 2), darkTeak, index * 0.55, DECK_TOP + 0.001, 0));
  forEach(range(-4, 5), placePlankSeam);
  const placePostPair = (side: number) => {
    const placeDeckPost = (otherSide: number) =>
      root.add(
        place(
          new THREE.CylinderGeometry(0.08, 0.08, 0.9, 10),
          bark,
          side * (HALF - 0.2),
          DECK_TOP - 0.55,
          otherSide * (HALF - 0.2)
        )
      );
    return forEach([-1, 1], placeDeckPost);
  };
  forEach([-1, 1], placePostPair);
  const lake = place(new THREE.BoxGeometry(HALF * 2 + 2.4, 0.04, HALF * 2 + 2.4), lakeMaterial, 0, DECK_TOP - 0.62, 0);
  const rail = place(new THREE.CylinderGeometry(0.025, 0.025, HALF * 2, 8), bamboo, 0, DECK_TOP + 0.45, -HALF + 0.05);
  rail.rotation.z = Math.PI / 2;
  const placeIndex = (index: number) =>
    place(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), bamboo, index * 0.6, DECK_TOP + 0.22, -HALF + 0.05);
  root.add(lake, rail, ...map(range(-4, 5), placeIndex));
  const placeBackgroundHill = (x: number, index: Index) =>
    place(
      new THREE.ConeGeometry(0.9 + (index % 2) * 0.3, 0.9 + (index % 2) * 0.4, 7),
      hill,
      x,
      DECK_TOP - 0.15,
      -HALF - 1.0
    );
  root.add(...map([-2.6, -0.6, 1.6], placeBackgroundHill));
}

/**
 * "Jalur Olah Sagu Sentani": a sago kitchen on a stilt deck where each step is a function. Steps: the trunk rack
 * (A) → the troughs with the teal cords of f → the pots with the coral cords of g → Mama Ruth's knotted record
 * with the gold cords of g ∘ f = R_f | R_g → two feast mats, 8 bowls against 7 (order matters) → the two
 * families' line, where injective steps keep every walk apart.
 */
export function buildSagoLineDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createSagoMaterials(surface);
  buildDeck(root, materials);

  const [radiusX, radiusZ] = CHAIN_SPOTS.rack;
  const [targetX, targetZ] = CHAIN_SPOTS.troughs;
  const [pixels, potsZ] = CHAIN_SPOTS.pots;
  registerPart(
    1,
    labelFor(1),
    makeLogRack(materials),
    at(radiusX, radiusZ),
    at(radiusX - 0.4, radiusZ - 0.6, 1.1),
    0.6
  );
  registerPart(
    2,
    labelFor(2),
    makePalungRow(materials),
    at(targetX, targetZ),
    at(targetX - 0.2, targetZ - 0.7, 1.4),
    0.6
  );
  registerPart(
    3,
    labelFor(3),
    makeBelangaHearth(materials),
    at(pixels, potsZ),
    at(pixels + 0.3, potsZ - 0.7, 1.2),
    0.55
  );

  const record = makeRopeRecord(materials);
  record.rotation.y = -0.5;
  registerPart(4, labelFor(4), record, at(2.0, -0.6), at(2.5, -0.9, 1.1), 0.55);

  registerPart(5, labelFor(5), makeTwoMaterials(materials), at(-1.15, 1.25), at(-1.9, 2.1, 0.9), 0.75);

  const families = makeTwoFamilies(materials);
  families.rotation.y = -0.2;
  registerPart(6, labelFor(6), families, at(1.2, 1.25), at(2.0, 2.1, 0.9), 0.75);
}
