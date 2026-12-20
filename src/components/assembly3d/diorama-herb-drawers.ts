import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { CAB_HEIGHT, DEPTH, PICK, PLINTH, cellY, createHerbMaterials } from "./sculpt-herb-materials";
import {
  makeCodeSlips,
  makeHerbCarcass,
  makeHerbDrawers,
  makeTriangleSlips,
  makeZigzagThread,
} from "./sculpt-herb-cabinet";
import { COUNTER_Y, buildHerbShop, makeCompartmentDrawer, makeLedgerAbacus } from "./sculpt-herb-counter";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "herb-drawers";
const FLOOR = -0.6;
const HALF = 2.5;
const CABINET_Z = -1.0;
const COUNTER_Z = 0.75;
const FRONT = DEPTH / 2;

/** Labels live in `copy/assembly3d.json` under `parts["herb-drawers"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, FLOOR + lift, z);

/** Pieces laid over the cabinet front are re-centred on an anchor on that front, so each part has its own socket and handle. */
function anchored(group: THREE.Group, anchorY: number) {
  const recenterChildOnFront = ({ position }: THREE.Object3D) => position.sub(new THREE.Vector3(0, anchorY, FRONT));
  forEach(group.children, recenterChildOnFront);
  return group;
}

/** World position of a point (0, y, front) on the cabinet. */
const onFront = (y: number) => at(0, CABINET_Z + FRONT, y);

/**
 * "Laci Kode Gang Pinggir": Engkong Liong's herbal shop in Semarang's Pecinan, where a wall cabinet of
 * drawers is the array of ℕ × ℕ and the ledger gives each drawer one code. Steps: the empty carcass of
 * 5 × 5 cubbies → the twenty-five drawers ⟨n, m⟩ → the gold slips of row 0, the triangular numbers
 * 0, 1, 3, 6, 10 → the red thread of the zig-zag count → the code slips of g(n, m), drawer ⟨1, 2⟩ = 7 in
 * gold → drawer ⟨1, 2⟩ on the counter with four compartments coded g(g(1, 2), k), which encodes ℕ³.
 */
export function buildHerbDrawersDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createHerbMaterials(surface);
  buildHerbShop(root, materials, FLOOR, HALF, COUNTER_Z);
  const ledger = makeLedgerAbacus(materials);
  ledger.position.copy(at(-0.7, COUNTER_Z, COUNTER_Y + 0.025));
  ledger.rotation.y = 0.15;
  root.add(ledger);

  registerPart(1, labelFor(1), makeHerbCarcass(materials), at(0, CABINET_Z), at(-0.9, CABINET_Z - 1.0, 0.25), 1.0);
  const mid = PLINTH + CAB_HEIGHT / 2;
  registerPart(
    2,
    labelFor(2),
    anchored(makeHerbDrawers(materials), mid),
    onFront(mid),
    at(0, CABINET_Z + 1.0, mid + 0.4),
    1.0
  );
  registerPart(
    3,
    labelFor(3),
    anchored(makeTriangleSlips(materials), cellY(0)),
    onFront(cellY(0)),
    at(0.2, CABINET_Z + 1.3, cellY(0) + 0.6),
    0.4
  );
  registerPart(
    4,
    labelFor(4),
    anchored(makeZigzagThread(materials), cellY(2)),
    onFront(cellY(2)),
    at(1.7, CABINET_Z + 1.0, cellY(2) + 0.3),
    0.6
  );
  registerPart(
    5,
    labelFor(5),
    anchored(makeCodeSlips(PICK), cellY(3)),
    onFront(cellY(3)),
    at(-1.7, CABINET_Z + 1.0, cellY(3) + 0.4),
    0.75
  );

  const drawer = makeCompartmentDrawer(materials);
  drawer.rotation.y = -0.2;
  registerPart(6, labelFor(6), drawer, at(0.8, COUNTER_Z, COUNTER_Y + 0.025), at(1.6, COUNTER_Z + 0.9, 1.2), 0.5);
}
