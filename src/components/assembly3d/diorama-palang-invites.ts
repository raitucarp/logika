import * as THREE from "three";
import { filter, forEach, get, range } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { RUNNING_KAMPUNG } from "@/components/formats/labs/cnt-math";
import { COUNT, EAVE, HOUSE_Z, LANE_Z, ROOF_TOP, createPalangMats, houseX } from "./sculpt-palang-mats";
import { buildKampungGround, makeHouses, makeLane } from "./sculpt-palang-lane";
import { FIRST_BAR, makeLanterns, makeNobodysList, makeRibbons, makeScrolls, umbulAt } from "./sculpt-palang-lists";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "palang-invites";
const FLOOR = -0.6;

/** Labels live in `copy/assembly3d.json` under `parts["palang-invites"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, FLOOR + lift, z);

/** The houses on their own list (each carries a lantern). */
const LIT = filter(range(COUNT), (i) => RUNNING_KAMPUNG[i][i]);

/**
 * "Daftar Undangan Palang Pintu": a Betawi kampung by Setu Babakan getting ready for palang pintu weddings.
 * Every house x writes a guest list g(x) ⊆ A, a map g : A → ℘(A). Steps: the lane and its bamboo palang →
 * the houses b, m, j (the set A) → a guest list over each door → ribbons to the houses on each list
 * (g(b) = {b, m}, g(m) = {j}, g(j) = {b, m, j}) → lanterns on houses on their own list (b and j) →
 * an umbul-umbul on the other (m) and Bang Jali with the list nobody holds, {m}, held by no house.
 */
export function buildPalangInvitesDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createPalangMats(pbr);
  buildKampungGround(root, FLOOR, mats);
  const row = at(0, HOUSE_Z);
  /** A part built in a frame whose origin is `home` gets its own socket at `anchor` (in that frame). */
  const socket = (step: number, g: THREE.Group, home: THREE.Vector3, anchor: THREE.Vector3, out: THREE.Vector3, radius: number) => {
    forEach(g.children, ({ position }) => position.sub(anchor));
    const spot = home.clone().add(anchor);
    registerPart(step, labelFor(step), g, spot, spot.clone().add(out), radius);
  };

  registerPart(1, labelFor(1), makeLane(mats), at(0, LANE_Z), at(-0.4, LANE_Z + 1.1, 0.3), 1.0);
  socket(2, makeHouses(mats), row, new THREE.Vector3(0, 0.35, 0), new THREE.Vector3(0, 0.9, 0.7), 1.0);
  socket(3, makeScrolls(mats), row, new THREE.Vector3(houseX(1), 0.43, 0.15), new THREE.Vector3(-1.1, 0.6, 0.9), 0.4);
  socket(4, makeRibbons(mats), row, new THREE.Vector3(0, ROOF_TOP + 0.3, -0.05), new THREE.Vector3(0, 0.9, 0.5), 0.6);
  const lamp = new THREE.Vector3(houseX(LIT[LIT.length - 1] ?? 0) + 0.27, EAVE.y - 0.13, EAVE.z - 0.06);
  socket(5, makeLanterns(mats), row, lamp, new THREE.Vector3(1.0, 0.5, 0.9), 0.35);
  socket(6, makeNobodysList(mats), row, umbulAt(FIRST_BAR).add(new THREE.Vector3(0, 0.6, 0)), new THREE.Vector3(1.2, 0.7, 0.9), 0.45);
}
