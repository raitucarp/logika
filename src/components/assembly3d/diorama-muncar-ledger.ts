import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createMuncarMaterials } from "./sculpt-muncar-materials";
import { makeBoard, makeHall } from "./sculpt-muncar-hall";
import { buildHallBase } from "./sculpt-muncar-hall-base";
import { makeCrates } from "./sculpt-muncar-crates";
import { makeEmbedRail, makeRopes } from "./sculpt-muncar-ropes";
import { makeBoxes } from "./sculpt-muncar-boxes";
import { PEG_ORIGIN_Z, RACK, STACKS, pegX, pegZ, rackX } from "./sculpt-muncar-example";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "muncar-ledger";
const FLOOR = -0.6;
/** The hall is drawn at 0.64 of its sculpted size so the whole of it stays in frame on a phone. */
const SIZE = 0.64;
/** The sculpted point set at the stage centre: a little toward the crates, so the hall sits up in the frame. */
const CENTRE = { x: 0.9, z: 0.9 };

/** Labels live in `copy/assembly3d.json` under `parts["muncar-ledger"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

/** A spot in the sculpted floor-top frame (x, height above the floor, z). */
const spot = (x: number, z: number, lift = 0) => new THREE.Vector3(x, lift, z);
/** Where a sculpted spot lands on the stage, root-local. */
const onStage = ({ x, y, z }: THREE.Vector3) =>
  new THREE.Vector3((x - CENTRE.x) * SIZE, FLOOR + y * SIZE, (z - CENTRE.z) * SIZE);

/**
 * Pieces built in floor-top coordinates are re-centred on an anchor and shrunk by SIZE inside an unscaled holder,
 * so each part has its own socket and its handle keeps its usual size above it.
 */
function anchored(group: THREE.Group, anchor: THREE.Vector3) {
  const recenterChild = ({ position }: THREE.Object3D) => position.sub(anchor);
  forEach(group.children, recenterChild);
  group.scale.setScalar(SIZE);
  return new THREE.Group().add(group);
}

/**
 * "Nota Lelang Muncar": the fish auction hall of Muncar on Juragan Haris's three nights. Steps: the hall's columns
 * and the low table → the ledger board ℕ², a peg per slip ⟨masuk, keluar⟩ with 0 … 7 on both edges → Wednesday's
 * slip ⟨7, 2⟩ as seven blue crates of fish in and two red crates of ice out → two boxes strung as diagonal ropes,
 * teal through Monday's ⟨0, 2⟩ and Tuesday's ⟨4, 6⟩ (box [0, 2]) and gold through ⟨7, 2⟩ (box [5, 0]), each running
 * on past the board's edge → Mbah Sumi's rack of balance boxes −3 … +5 with the three slips filed → the gold rail
 * n ↦ [n, 0] along keluar = 0.
 */
export function buildMuncarLedgerDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createMuncarMaterials(surface);
  const base = new THREE.Group();
  base.position.copy(onStage(spot(0, 0)));
  base.scale.setScalar(SIZE);
  root.add(base);
  buildHallBase(base, materials, 0);
  /** Registers a sculpted piece with its socket at `anchor`, exploding to `out` (both in the sculpted frame). */
  const part = (step: number, group: THREE.Group, anchor: THREE.Vector3, out: THREE.Vector3, radius: number) =>
    registerPart(step, labelFor(step), anchored(group, anchor), onStage(anchor), onStage(out), radius * SIZE);

  part(1, makeHall(materials), spot(0, 0), spot(0, -0.4, 0.9), 1.2);
  part(2, makeBoard(materials), spot(pegX(3), pegZ(3), 0.3), spot(pegX(3) - 0.6, pegZ(3), 1.5), 0.9);
  const mid = (STACKS.inX + STACKS.outX) / 2;
  part(3, makeCrates(materials), spot(mid, STACKS.z), spot(mid - 0.3, STACKS.z - 0.5, 1.0), 0.5);
  part(4, makeRopes(materials), spot(pegX(3), pegZ(3), 0.46), spot(pegX(3), pegZ(3) - 0.4, 1.9), 0.7);
  part(5, makeBoxes(materials), spot(rackX(0), RACK.z), spot(rackX(0) + 0.4, RACK.z - 0.4, 1.0), 0.6);
  part(6, makeEmbedRail(materials), spot(pegX(3), PEG_ORIGIN_Z, 0.38), spot(pegX(3), PEG_ORIGIN_Z + 0.9, 1.1), 0.5);
}
