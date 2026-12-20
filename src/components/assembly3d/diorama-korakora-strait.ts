import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createKorakoraMaterials } from "./sculpt-korakora-materials";
import { buildStraitBase, makeHarbour } from "./sculpt-korakora-harbour";
import { makeBuoys, makeFleet, makeYusufAndStar } from "./sculpt-korakora-fleet";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "korakora-strait";
const FLOOR = -0.6;

/** Labels live in `copy/assembly3d.json` under `parts["korakora-strait"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, FLOOR + lift, z);

/** Pieces built in world coordinates are re-centred on an anchor, so each part has its own socket and handle. */
function anchored(group: THREE.Group, anchor: THREE.Vector3) {
  const recenterChild = ({ position }: THREE.Object3D) => position.sub(anchor);
  forEach(group.children, recenterChild);
  return group;
}

/**
 * "Selat Kora-Kora": the strait between Ternate and Tidore on the running example ℤ⁺ and ℤ. Steps: Ternate's
 * harbour with berths 1 … 6 under Gamalama → Tidore's harbour with berths −2 … 3 under Kiematubu → Ternate's
 * fleet moored at Tidore by Kapita Hamid's f(n) = n → Tidore's fleet moored at Ternate by Nona Ade's g → red
 * buoys on the berths left empty on both shores → Om Yusuf on the Maitara rock with his star: ℤ⁺ ≈ ℤ.
 */
export function buildKorakoraStraitDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createKorakoraMaterials(surface);
  buildStraitBase(root, materials, FLOOR);

  const left = at(-1.9, 0);
  const right = at(1.9, 0);
  registerPart(
    1,
    labelFor(1),
    anchored(makeHarbour(materials, "ternate", FLOOR), left),
    left,
    at(-2.3, -0.6, 0.5),
    1.0
  );
  registerPart(
    2,
    labelFor(2),
    anchored(makeHarbour(materials, "tidore", FLOOR), right),
    right,
    at(2.3, -0.6, 0.5),
    1.0
  );

  const toTidore = at(0.78, -0.24);
  const toTernate = at(-0.78, 0.24);
  registerPart(
    3,
    labelFor(3),
    anchored(makeFleet(materials, "ternate", FLOOR), toTidore),
    toTidore,
    at(0.5, 0.6, 0.7),
    0.6
  );
  registerPart(
    4,
    labelFor(4),
    anchored(makeFleet(materials, "tidore", FLOOR), toTernate),
    toTernate,
    at(-0.5, 0.9, 0.7),
    0.7
  );

  const buoys = at(0, -0.4);
  registerPart(5, labelFor(5), anchored(makeBuoys(materials, FLOOR), buoys), buoys, at(0, 0.6, 0.9), 0.6);

  const rock = at(0, -1.58);
  registerPart(6, labelFor(6), makeYusufAndStar(materials), rock, at(0, -1.2, 0.9), 0.45);
}
