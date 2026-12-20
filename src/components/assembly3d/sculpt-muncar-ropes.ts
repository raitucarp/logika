import * as THREE from "three";
import { forEach, head, last } from "lodash-es";
import type { IntegerSlip } from "@/data/schema/integers-lab";
import { place } from "./sculpt-mirror-shelf";
import { muncarPlate, type MuncarMaterials } from "./sculpt-muncar-materials";
import { TABLE_TOP } from "./sculpt-muncar-hall";
import {
  BOARD_SIZE,
  PEG_ORIGIN_X,
  PEG_ORIGIN_Z,
  GAP,
  HARIS_LINE,
  NATS,
  PLATE_HEIGHT,
  RABU_LINE,
  pegX,
  pegZ,
} from "./sculpt-muncar-example";
import { makeHaris } from "./sculpt-muncar-figures";

const ROPE_Y = TABLE_TOP + 0.16;
const at = ({ masuk, keluar }: IntegerSlip) => new THREE.Vector3(pegX(masuk), ROPE_Y, pegZ(keluar));
/** How far past the last peg in the window the rope runs on (in pegs), off the edge of the board. */
const REACH = 1.0;

/**
 * One box as a rope: from a ring round its simplest slip, peg by peg up the diagonal to the window's edge, then on
 * past the board's edge, ending in an arrowhead (the box has no last slip).
 */
function classRope(line: IntegerSlip[], material: THREE.Material) {
  const group = new THREE.Group();
  const first = head(line);
  const second = last(line);
  if (!first || !second) return group;
  const start = at(first);
  const step = new THREE.Vector3(GAP, 0, -GAP);
  const end = at(second).addScaledVector(step, REACH);
  const curve = new THREE.LineCurve3(start, end);
  group.add(place(new THREE.TubeGeometry(curve, 8, 0.022, 8, false), material, 0, 0, 0));
  const tip = place(new THREE.ConeGeometry(0.06, 0.16, 12), material, end.x, end.y, end.z);
  tip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), step.clone().normalize());
  const ring = place(new THREE.TorusGeometry(0.09, 0.016, 8, 24), material, start.x, ROPE_Y - 0.06, start.z);
  ring.rotation.x = Math.PI / 2;
  group.add(tip, ring);
  return group;
}

/**
 * Step 4 · two boxes strung on the board: a teal rope through Juragan Haris's ⟨0, 2⟩ and ⟨4, 6⟩ and every slip of
 * their box [0, 2], and a gold rope through his Wednesday ⟨7, 2⟩ and its box [5, 0]; Haris stands behind the
 * board's back-right corner holding a slip. Origin at the floor's top, in world x and z.
 */
export function makeRopes(materials: MuncarMaterials) {
  const { ribbonGold, ribbonTeal } = materials;
  const group = new THREE.Group();
  group.add(classRope(RABU_LINE, ribbonGold), classRope(HARIS_LINE, ribbonTeal));
  const haris = makeHaris(materials);
  haris.position.set(pegX(BOARD_SIZE - 1) - 0.15, 0, pegZ(BOARD_SIZE - 1) - 0.75);
  haris.rotation.y = 0.5;
  group.add(haris);
  return group;
}

/**
 * Step 6 · the embedding n ↦ [n, 0]: a gold rail along the row keluar = 0, a gold cap on each slip ⟨n, 0⟩, and a
 * signboard in front of the table. Origin at the floor's top, in world x and z.
 */
export function makeEmbedRail(materials: MuncarMaterials) {
  const { gold, darkTeak } = materials;
  const group = new THREE.Group();
  const rail = place(
    new THREE.CylinderGeometry(0.018, 0.018, pegX(BOARD_SIZE - 1) - PEG_ORIGIN_X + 0.2, 8),
    gold,
    (PEG_ORIGIN_X + pegX(BOARD_SIZE - 1)) / 2,
    TABLE_TOP + 0.08,
    PEG_ORIGIN_Z + 0.17
  );
  rail.rotation.z = Math.PI / 2;
  group.add(rail);
  const addNat = (nat: number) =>
    group.add(place(new THREE.SphereGeometry(0.05, 12, 10), gold, pegX(nat), TABLE_TOP + 0.16, PEG_ORIGIN_Z));
  forEach(NATS, addNat);
  const sign = muncarPlate("n ↦ [n, 0]", 1.4, PLATE_HEIGHT, "#6b4a10", "#fbf0cf");
  const screenX = pegX(3);
  sign.position.set(screenX, 0.06 + PLATE_HEIGHT / 2, PEG_ORIGIN_Z + 1.15);
  sign.rotation.x = -0.25;
  group.add(sign, place(new THREE.BoxGeometry(0.04, 0.12, 0.04), darkTeak, screenX, 0.06, PEG_ORIGIN_Z + 1.13));
  return group;
}
