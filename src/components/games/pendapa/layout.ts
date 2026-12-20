import * as THREE from "three";
import { flatMap, map, some } from "lodash-es";
import type { Specification, Station } from "./types";

/**
 * Pendapa layout on a 7 × 7 floor, written in screen-aligned diagonal
 * coordinates: depth r = x + z grows down the screen, h = x − z grows to the
 * right. Everything that matters sits in a wide, shallow band (r ≈ 2…11) so
 * the camera can frame it large: the gong and the sentence slots at the
 * back, the scribes at the left and right corners, the packing mat in the
 * middle, the tray in front of it and the order board on the gate.
 * Portrait phones stack the same parts in rows instead (see portrait.ts).
 */

export const FLOOR = 7;

/** World point at depth r, sideways h, height y. */
export const at = (depth: number, height: number, y = 0) =>
  new THREE.Vector3((depth + height) / 2, y, (depth - height) / 2);

/** Rotation that makes a group's local x run left-to-right on screen and local z toward the viewer. */
export const FACE = Math.PI / 4;

/** Sizes of in-world text (world units of sprite height, before the portrait factor). */
export const TEXT = { title: 0.4, sign: 0.36, small: 0.34, tiny: 0.32 };

/** In-world text grows by this factor on portrait phones. */
export const PORTRAIT_UI = 1.4;

export const GATE_DEPTH = 11.6;

/** Heights of a scribe's three plaques (archive, rule, name), each one sprite-height (≈ 1.22 × size) apart. */
export const plaqueYValues = (ui: number) => {
  const step = (first: number, second: number) => ((first + second) / 2) * 1.22 * ui + 0.04;
  const archive = 1.3 + (TEXT.small * ui * 1.22) / 2;
  const rule = archive + step(TEXT.small, TEXT.sign);
  const name = rule + step(TEXT.sign, TEXT.title);
  return { archive, rule, name, top: name + (TEXT.title * ui) / 2 };
};

/** Where every part of the diorama stands; one set for wide canvases, one built per level for portrait. */
export interface Spots {
  isPortrait: boolean;
  gong: THREE.Vector3;
  /** Where the gong's sign hangs; on wide canvases sentence tasks show the elders' question there instead. */
  gongSignY: number;
  grand: THREE.Vector3;
  grandSignY: number;
  slots: THREE.Vector3[];
  rug: THREE.Vector3;
  /** The order board: hanging on the gate, or (portrait) the bottom line of the plate above the scribes. */
  board: THREE.Vector3;
  courierHome: THREE.Vector3;
  courierWork: THREE.Vector3;
  /** Spots for sentence tiles (up to twelve). */
  tiles: THREE.Vector3[];
  /** Tray position of token i of n. */
  tray: (index: number, tokenCount: number) => THREE.Vector3;
  station: Record<Station, THREE.Vector3>;
  /** The floor's centre and its size relative to the 7 × 7 pendapa. */
  floor: { readonly center: THREE.Vector3; readonly scale: number };
}

const createSlot = (height: number) => at(3.4, height);
const createTile = (depth: number) => {
  const createTileSpot = (height: number) => at(depth, height);
  return map([-3, 0, 3], createTileSpot);
};

export const WIDE: Spots = {
  isPortrait: false,
  gong: at(2, 0),
  gongSignY: 1.9,
  // The grand chest and the bench take the gong's place at the back when the level has no gong.
  grand: at(2, 0),
  grandSignY: 1.35,
  slots: map([-2.8, 0, 2.8], createSlot),
  rug: at(6.6, 0),
  board: at(11.35, 0, 0.95),
  courierHome: at(10.8, 1.4),
  courierWork: at(8, 1.5),
  // Four rows of three between the slots and the tray.
  tiles: flatMap([4.8, 6, 7.2, 8.4], createTile),
  // Up to four tokens, centred in front of the mat.
  tray: (index, count) => at(9.6, (index - (count - 1) / 2) * 1.8),
  station: {
    kiri: at(5.4, -6),
    kanan: at(5.4, 6),
    both: at(1.8, 0),
    // The elders' verdict places flank the gong at the back, wide enough to clear the chest's sign.
    tolak: at(1.6, 3.6),
    terima: at(1.6, -3.6),
  },
  floor: { center: at(6, 0), scale: 1 },
};

/** The wide layout of a level: a level with a gong keeps the chest and the bench in front of it. */
export const wideSpots = ({ tasks }: Specification): Spots =>
  some(tasks, { kind: "argue" })
    ? { ...WIDE, grand: at(3.8, 0), station: { ...WIDE.station, both: at(4.2, 0) } }
    : WIDE;
