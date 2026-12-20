import * as THREE from "three";
import { get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createSasandoMaterials } from "./sculpt-sasando-materials";
import { buildYard } from "./sculpt-sasando-yard";
import { makeRing, makeStrings, makeTube } from "./sculpt-sasando-body";
import { makeAbove, makeHalving, makeResonator } from "./sculpt-sasando-class";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "sasando-strings";
const FLOOR = -0.6;
/** The sasando is drawn 1.35 times its sculpted size so its strings read from the studio camera. */
const SIZE = 1.35;
const TUBE_AT = { x: -0.2, z: 0.1 };
const RAIL_AT = { x: 1.55, z: -0.15 };

/** Labels live in `copy/assembly3d.json` under `parts["sasando-strings"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, FLOOR + lift, z);
/** A part grown by SIZE inside an unscaled holder, so its handle sits just above it at its usual size. */
const sized = (group: THREE.Group) => {
  group.scale.setScalar(SIZE);
  return new THREE.Group().add(group);
};

/**
 * "Setem Sasando Rote": Bapa Lodo builds a sasando in his yard among the lontar palms. Steps: the bamboo tube with
 * its ring of pegs → the strings with his bridges at 1; 1,4; 1,41; … → the ε ring that holds every tuning after
 * turn ℓ → Ita's tunings from above and the rack of differences 1/10ⁿ that tends to 0 → the lontar resonator that
 * takes the whole class [f] = [k] = [g] → Ita's halving rail closing in on √2 from both sides.
 */
export function buildSasandoStringsDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createSasandoMaterials(surface);
  buildYard(root, FLOOR, materials);
  const { x, z } = TUBE_AT;

  registerPart(1, labelFor(1), sized(makeTube(materials)), at(x, z), at(x - 0.9, z - 0.5, 0.3), 1.1);
  registerPart(2, labelFor(2), sized(makeStrings(materials)), at(x, z), at(x - 0.5, z + 0.9, 0.6), 1.0);
  registerPart(3, labelFor(3), sized(makeRing(materials)), at(x, z), at(x + 0.2, z + 0.8, 1.6), 0.4);
  registerPart(4, labelFor(4), sized(makeAbove(materials)), at(x, z), at(x + 0.7, z + 0.6, 0.5), 0.9);
  registerPart(5, labelFor(5), sized(makeResonator(materials)), at(x, z), at(x - 1.0, z - 0.6, 0.4), 1.0);
  registerPart(
    6,
    labelFor(6),
    sized(makeHalving(materials)),
    at(RAIL_AT.x, RAIL_AT.z),
    at(RAIL_AT.x + 0.3, RAIL_AT.z + 0.6, 0.6),
    0.9
  );
}
