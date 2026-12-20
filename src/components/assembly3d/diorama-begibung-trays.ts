import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { FLOOR_HEIGHT, bowlSpot, createBegibungMaterials } from "./sculpt-begibung-materials";
import { buildYard, makeBerugaq } from "./sculpt-begibung-berugaq";
import { makeDulangAndGuests } from "./sculpt-begibung-guests";
import { makeKobokan, makeOwnerCards, makePlates } from "./sculpt-begibung-table";
import { laneAt, makeLane } from "./sculpt-begibung-lane";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "begibung-trays";
const FLOOR = -0.6;
/** The berugaq stands a little back; the endless lane runs along the front of the yard. */
const BERUGAQ_Z = -0.25;
const LANE = { x: -1.35, z: 1.35 };

/** Labels live in `copy/assembly3d.json` under `parts["begibung-trays"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, FLOOR + lift, z);

/**
 * "Dulang Begibung Sasak": a begawe at the foot of Rinjani. Inaq Sinah sets one kobokan right of every plate
 * and never counts, as Frege's waiter lays a knife right of every plate. Steps: the berugaq floor and pandan mat
 * → the dulang and its guests T = {t₁, …, t₄} → the plates, f(t_i) = p_i → the kobokan, g(p_i) = k_i (so
 * g ∘ f pairs guests with bowls) → the owner cards, the inverse read back → the endless lane where guest n sits
 * at place 2n (ℕ ≈ E).
 */
export function buildBegibungTraysDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createBegibungMaterials(surface);
  buildYard(root, FLOOR, materials);
  const top = at(0, BERUGAQ_Z, FLOOR_HEIGHT);
  /** A part built in the floor-top frame gets its own socket at `anchor` (in that frame). */
  const socket = (step: number, group: THREE.Group, anchor: THREE.Vector3, out: THREE.Vector3, radius: number) => {
    const recenterChild = ({ position }: THREE.Object3D) => position.sub(anchor);
    forEach(group.children, recenterChild);
    const spot = top.clone().add(anchor);
    registerPart(step, labelFor(step), group, spot, spot.clone().add(out), radius);
  };

  registerPart(1, labelFor(1), makeBerugaq(materials), at(0, BERUGAQ_Z), at(-0.8, BERUGAQ_Z - 1.0, 0.3), 1.1);
  socket(2, makeDulangAndGuests(materials), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.9, 0.6), 0.8);
  socket(3, makePlates(materials), new THREE.Vector3(0, 0.01, 0), new THREE.Vector3(-1.3, 0.6, 0.7), 0.5);
  socket(4, makeKobokan(materials), bowlSpot(0, 0.01), new THREE.Vector3(1.4, 0.7, 0.6), 0.45);
  socket(5, makeOwnerCards(materials), bowlSpot(1, 0.08), new THREE.Vector3(1.2, 0.9, -0.4), 0.45);
  const mid = laneAt(4);
  const lane = makeLane(materials);
  const recenterLaneChild = ({ position }: THREE.Object3D) => position.sub(mid);
  forEach(lane.children, recenterLaneChild);
  registerPart(
    6,
    labelFor(6),
    lane,
    at(LANE.x + mid.x, LANE.z + mid.z),
    at(LANE.x + mid.x, LANE.z + mid.z + 0.9, 0.5),
    0.8
  );
}
