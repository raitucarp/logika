import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { AXIS_Y, COUNT, DECK_H, cannonX, createCannonMats, muzzleOf } from "./sculpt-cannon-mats";
import { RIVER, buildKapuasBank, makeCannons, makeDeck } from "./sculpt-cannon-bank";
import { BOARD_H, lampAt, makeDiagonal, makeRecordBoard, makeRibbons, makeVolley } from "./sculpt-cannon-show";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "carbide-cannons";
const FLOOR = -0.6;
/** The deck on the near bank, and Kak Ros's board on the far bank (slightly to the right, clear of the cannons' line). */
const DECK_Z = 0.95;
const BOARD = { x: 0.9, z: RIVER.far - 0.25, lift: 0.04 };

/** Labels live in `copy/assembly3d.json` under `parts["carbide-cannons"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, FLOOR + lift, z);

/**
 * "Meriam Karbit Kapuas": the log cannons on the Kapuas bank in Pontianak, the night before Lebaran. A set
 * Z ⊆ ℤ⁺ is played as a firing pattern: cannon n fires iff n ∈ Z, the surjection f : ℘(ℤ⁺) → 𝔹^ω. Steps: the
 * deck and its cradles → six numbered log cannons → ribbons on 2, 4, 6 (Z = the evens) → the volley 010101…
 * → Kak Ros's record board of Iman's list Z₁ … Z₆ → the diagonal ringed and its flipped row lit (001001),
 * a pattern no row of the list produced.
 */
export function buildCarbideCannonsDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createCannonMats(pbr);
  buildKapuasBank(root, FLOOR, mats);
  const deck = at(0, DECK_Z);
  const board = at(BOARD.x, BOARD.z, BOARD.lift);
  /** A part built in a frame whose origin is `home` gets its own socket at `anchor` (in that frame). */
  const socket = (step: number, g: THREE.Group, home: THREE.Vector3, anchor: THREE.Vector3, out: THREE.Vector3, radius: number) => {
    forEach(g.children, ({ position }) => position.sub(anchor));
    const spot = home.clone().add(anchor);
    registerPart(step, labelFor(step), g, spot, spot.clone().add(out), radius);
  };

  registerPart(1, labelFor(1), makeDeck(mats), deck, at(-0.6, DECK_Z + 1.0, 0.3), 1.0);
  socket(2, makeCannons(mats), deck, new THREE.Vector3(0, DECK_H + AXIS_Y, 0), new THREE.Vector3(0.3, 0.9, 0.8), 0.9);
  socket(3, makeRibbons(mats), deck, new THREE.Vector3(cannonX(4), DECK_H + AXIS_Y, 0), new THREE.Vector3(-1.2, 0.7, 0.7), 0.4);
  const mouth = muzzleOf(4).add(new THREE.Vector3(0, DECK_H + 0.15, 0));
  socket(4, makeVolley(mats), deck, mouth, new THREE.Vector3(1.4, 0.8, 0.5), 0.45);
  registerPart(5, labelFor(5), makeRecordBoard(mats), board, at(BOARD.x - 1.6, BOARD.z + 0.6, 0.8), 0.6);
  const diagAnchor = lampAt(Math.floor(COUNT / 2), Math.floor(COUNT / 2)).add(new THREE.Vector3(0, 0.25, 0));
  socket(6, makeDiagonal(mats), board, diagAnchor, new THREE.Vector3(1.0, 0.6 + BOARD_H * 0.2, 0.9), 0.45);
}
