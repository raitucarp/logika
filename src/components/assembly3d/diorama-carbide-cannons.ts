import * as THREE from "three";
import { forEach, get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { AXIS_Y, COUNT, DECK_HEIGHT, cannonX, createCannonMaterials, muzzleOf } from "./sculpt-cannon-materials";
import { RIVER, buildKapuasBank, makeCannons, makeDeck } from "./sculpt-cannon-bank";
import { makeRibbons, makeVolley } from "./sculpt-cannon-show";
import { BOARD_HEIGHT, lampAt, makeDiagonal, makeRecordBoard } from "./sculpt-cannon-record";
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
export function buildCarbideCannonsDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createCannonMaterials(surface);
  buildKapuasBank(root, FLOOR, materials);
  const deck = at(0, DECK_Z);
  const board = at(BOARD.x, BOARD.z, BOARD.lift);
  /** A part built in a frame whose origin is `home` gets its own socket at `anchor` (in that frame). */
  const socket = (
    step: number,
    group: THREE.Group,
    home: THREE.Vector3,
    anchor: THREE.Vector3,
    out: THREE.Vector3,
    radius: number
  ) => {
    const recenterChild = ({ position }: THREE.Object3D) => position.sub(anchor);
    forEach(group.children, recenterChild);
    const spot = home.clone().add(anchor);
    registerPart(step, labelFor(step), group, spot, spot.clone().add(out), radius);
  };

  registerPart(1, labelFor(1), makeDeck(materials), deck, at(-0.6, DECK_Z + 1.0, 0.3), 1.0);
  socket(
    2,
    makeCannons(materials),
    deck,
    new THREE.Vector3(0, DECK_HEIGHT + AXIS_Y, 0),
    new THREE.Vector3(0.3, 0.9, 0.8),
    0.9
  );
  socket(
    3,
    makeRibbons(materials),
    deck,
    new THREE.Vector3(cannonX(4), DECK_HEIGHT + AXIS_Y, 0),
    new THREE.Vector3(-1.2, 0.7, 0.7),
    0.4
  );
  const mouth = muzzleOf(4).add(new THREE.Vector3(0, DECK_HEIGHT + 0.15, 0));
  socket(4, makeVolley(materials), deck, mouth, new THREE.Vector3(1.4, 0.8, 0.5), 0.45);
  registerPart(5, labelFor(5), makeRecordBoard(materials), board, at(BOARD.x - 1.6, BOARD.z + 0.6, 0.8), 0.6);
  const diagonalAnchor = lampAt(Math.floor(COUNT / 2), Math.floor(COUNT / 2)).add(new THREE.Vector3(0, 0.25, 0));
  socket(
    6,
    makeDiagonal(materials),
    board,
    diagonalAnchor,
    new THREE.Vector3(1.0, 0.6 + BOARD_HEIGHT * 0.2, 0.9),
    0.45
  );
}
