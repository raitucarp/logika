import * as THREE from "three";
import { get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createLontaraMaterials } from "./sculpt-lontara-materials";
import { makeLedger } from "./sculpt-lontara-ledger";
import { buildStiltFloor, makeLampAndLetter, makePinisiModel } from "./sculpt-lontara-house";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "lontara-ledger";
const DECK_TOP = -0.6;
const HALF = 2.5;

/** Labels live in `copy/assembly3d.json` under `parts["lontara-ledger"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/**
 * "Kamus Bolak-Balik Lontara": Puang Sitti's house on stilts in Soppeng, where translation tables are
 * ledger boards of signs and slips joined by threads. Steps: the four signs KA, NGKA, PA, MPA on their
 * lontar leaf (A) → the rack of the letter's spellings, with "fa", which no sign reaches (E) → the threads
 * of t, injective but not onto → the threads back of the left inverse g, "fa" going to the default PA →
 * the sailors' rough table s, onto but not injective, whose right inverse h strands NGKA and MPA →
 * the full two-way dictionary f with f⁻¹.
 */
export function buildLontaraLedgerDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createLontaraMaterials(surface);
  buildStiltFloor(root, materials, DECK_TOP, HALF);
  const boat = makePinisiModel(materials);
  boat.position.copy(at(0, -1.55));
  boat.rotation.y = 0.4;
  const desk = makeLampAndLetter(materials);
  desk.position.copy(at(-0.1, 0.75));
  root.add(boat, desk);

  registerPart(1, labelFor(1), makeLedger(materials, { signs: 4, slips: 0 }), at(-1.3, -1.5), at(-2.0, -2.1, 1.0), 0.9);
  registerPart(2, labelFor(2), makeLedger(materials, { signs: 0, slips: 5 }), at(1.3, -1.5), at(2.0, -2.1, 1.0), 0.9);
  registerPart(
    3,
    labelFor(3),
    makeLedger(materials, { signs: 4, slips: 5, forth: [0, 1, 2, 3] }),
    at(-1.3, 0),
    at(-2.2, 0.2, 0.9),
    0.9
  );
  registerPart(
    4,
    labelFor(4),
    makeLedger(materials, { signs: 4, slips: 5, forth: [0, 1, 2, 3], back: [0, 1, 2, 3, 2], fallback: 4 }),
    at(1.3, 0),
    at(2.2, 0.2, 0.9),
    0.9
  );
  registerPart(
    5,
    labelFor(5),
    makeLedger(materials, { signs: 4, slips: 2, forth: [0, 0, 1, 1], back: [0, 2], lost: [1, 3] }),
    at(-1.3, 1.5),
    at(-2.0, 2.3, 0.9),
    0.9
  );
  registerPart(
    6,
    labelFor(6),
    makeLedger(materials, { signs: 4, slips: 4, forth: [0, 1, 2, 3], back: [0, 1, 2, 3] }),
    at(1.3, 1.5),
    at(2.0, 2.3, 0.9),
    0.9
  );
}
