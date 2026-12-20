import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createSandeqMaterials } from "./sculpt-sandeq-materials";
import { buildBeach, makeSandeqHull, makeSandeqMast, makeSandeqOutriggers, makeTrestles } from "./sculpt-sandeq-beach";
import { makeFlagRow, makeSquareRootLadder } from "./sculpt-sandeq-rig";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "sandeq-hull";
const FLOOR = -0.6;
/** The boat sits a little back on the sand, so the flag row in front of it stays on the beach. */
const BOAT_Z = -0.35;
/** The beach is drawn at 0.84 of its sculpted size, set back a little, so the hull and all thirteen flags fit a phone. */
const SIZE = 0.84;
const CENTRE = { x: 0, z: 0.35 };

/** Labels live in `copy/assembly3d.json` under `parts["sandeq-hull"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

/** A sculpted spot (x, height above the floor, z) as it lands on the stage, root-local. */
const at = (x: number, z: number, lift = 0) =>
  new THREE.Vector3((x - CENTRE.x) * SIZE, FLOOR + lift * SIZE, (z - CENTRE.z) * SIZE);

/**
 * "Uji Laik Sandeq Mandar": Pua' Ramli's sandeq on the beach of Majene before the race, inspected check by check.
 * Steps: the trestles (the definition everything rests on) → the hull (ℤ built from slips [a, b]) → the two
 * outriggers (+ and ×, associative, commutative, distributive) → the mast with its sail furled (the order ≤) →
 * Indah's thirteen flags, green for ℚ up to the twelfth (an ordered field), red at completeness → the rope ladder towards √2, rung after rung with
 * q = (2p + 2)/(p + 2), the top never reached (a cut with no greatest member; ℝ is complete).
 */
export function buildSandeqHullDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createSandeqMaterials(surface);
  const base = new THREE.Group();
  base.position.copy(at(0, 0));
  base.scale.setScalar(SIZE);
  root.add(base);
  buildBeach(base, materials, 0);
  /** Registers a part built round the boat's origin with its socket at `anchor` (x, lift, z), exploding by `out`. */
  const socket = (
    step: number,
    group: THREE.Group,
    anchor: THREE.Vector3,
    { x, z, y }: THREE.Vector3,
    radius: number
  ) => {
    const recenterChild = ({ position }: THREE.Object3D) => position.sub(anchor);
    forEach(group.children, recenterChild);
    group.scale.setScalar(SIZE);
    const spot = at(anchor.x, BOAT_Z + anchor.z, anchor.y);
    const away = at(anchor.x + x, BOAT_Z + anchor.z + z, anchor.y + y);
    registerPart(step, labelFor(step), new THREE.Group().add(group), spot, away, radius * SIZE);
  };
  const pointAt = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  socket(1, makeTrestles(materials), pointAt(0, 0.1, 0), pointAt(0, 0.3, -1.0), 0.9);
  socket(2, makeSandeqHull(materials), pointAt(0, 0.3, 0), pointAt(0, 1.0, 0.2), 1.0);
  socket(3, makeSandeqOutriggers(materials), pointAt(0, 0.1, 0.59), pointAt(-0.6, 0.7, -1.3), 0.8);
  socket(4, makeSandeqMast(materials), pointAt(0.31, 0.8, 0), pointAt(0.7, 1.0, 0.3), 0.5);
  socket(5, makeFlagRow(materials), pointAt(0, 0.55, 1.09), pointAt(0, 0.9, 0.4), 0.9);
  socket(6, makeSquareRootLadder(materials), pointAt(0.31, 0.85, 0.06), pointAt(1.1, 0.5, 1.0), 0.45);
}
