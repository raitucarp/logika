import * as THREE from "three";
import { forEach, get, map, range } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import { createSagoMats, type SagoMats } from "./sculpt-sago-mats";
import { CHAIN_SPOTS, makeBelangaHearth, makeLogRack, makePalungRow } from "./sculpt-sago-chain";
import { makeRopeRecord } from "./sculpt-sago-record";
import { makeTwoFamilies, makeTwoMats } from "./sculpt-sago-feast";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "sago-line";
const DECK_TOP = -0.6;
const HALF = 2.5;

/** Labels live in `copy/assembly3d.json` under `parts["sago-line"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The kitchen deck of a stilt house on Lake Sentani: plank floor on posts in the water, a rail, green hills across the lake. */
function buildDeck(root: THREE.Group, mats: SagoMats) {
  const { teak, darkTeak, bark, lake: lakeMat, bamboo, hill } = mats;
  root.add(place(new THREE.BoxGeometry(HALF * 2, 0.2, HALF * 2), teak, 0, DECK_TOP - 0.1, 0));
  forEach(range(-4, 5), (i) => root.add(place(new THREE.BoxGeometry(0.02, 0.005, HALF * 2), darkTeak, i * 0.55, DECK_TOP + 0.001, 0)));
  forEach([-1, 1], (sx) =>
    forEach([-1, 1], (sz) => root.add(place(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 10), bark, sx * (HALF - 0.2), DECK_TOP - 0.55, sz * (HALF - 0.2))))
  );
  const lake = place(new THREE.BoxGeometry(HALF * 2 + 2.4, 0.04, HALF * 2 + 2.4), lakeMat, 0, DECK_TOP - 0.62, 0);
  const rail = place(new THREE.CylinderGeometry(0.025, 0.025, HALF * 2, 8), bamboo, 0, DECK_TOP + 0.45, -HALF + 0.05);
  rail.rotation.z = Math.PI / 2;
  root.add(lake, rail, ...map(range(-4, 5), (i) => place(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), bamboo, i * 0.6, DECK_TOP + 0.22, -HALF + 0.05)));
  root.add(...map([-2.6, -0.6, 1.6], (x, i) => place(new THREE.ConeGeometry(0.9 + (i % 2) * 0.3, 0.9 + (i % 2) * 0.4, 7), hill, x, DECK_TOP - 0.15, -HALF - 1.0)));
}

/**
 * "Jalur Olah Sagu Sentani": a sago kitchen on a stilt deck where each step is a function. Steps: the trunk rack
 * (A) → the troughs with the teal cords of f → the pots with the coral cords of g → Mama Ruth's knotted record
 * with the gold cords of g ∘ f = R_f | R_g → two feast mats, 8 bowls against 7 (order matters) → the two
 * families' line, where injective steps keep every walk apart.
 */
export function buildSagoLineDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createSagoMats(pbr);
  buildDeck(root, mats);

  const [rx, rz] = CHAIN_SPOTS.rack;
  const [tx, tz] = CHAIN_SPOTS.troughs;
  const [px, pz] = CHAIN_SPOTS.pots;
  registerPart(1, labelFor(1), makeLogRack(mats), at(rx, rz), at(rx - 0.4, rz - 0.6, 1.1), 0.6);
  registerPart(2, labelFor(2), makePalungRow(mats), at(tx, tz), at(tx - 0.2, tz - 0.7, 1.4), 0.6);
  registerPart(3, labelFor(3), makeBelangaHearth(mats), at(px, pz), at(px + 0.3, pz - 0.7, 1.2), 0.55);

  const record = makeRopeRecord(mats);
  record.rotation.y = -0.5;
  registerPart(4, labelFor(4), record, at(2.0, -0.6), at(2.5, -0.9, 1.1), 0.55);

  registerPart(5, labelFor(5), makeTwoMats(mats), at(-1.15, 1.25), at(-1.9, 2.1, 0.9), 0.75);

  const families = makeTwoFamilies(mats);
  families.rotation.y = -0.2;
  registerPart(6, labelFor(6), families, at(1.2, 1.25), at(2.0, 2.1, 0.9), 0.75);
}
