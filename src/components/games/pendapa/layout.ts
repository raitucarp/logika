import * as THREE from "three";
import { flatMap, map } from "lodash-es";
import type { Station } from "./types";

/**
 * Pendapa layout on a 7 × 7 floor, written in screen-aligned diagonal
 * coordinates: depth r = x + z grows down the screen, h = x − z grows to the
 * right. Everything that matters sits in a wide, shallow band (r ≈ 2…11) so
 * the camera can frame it large: the gong and the sentence slots at the
 * back, the scribes at the left and right corners, the packing mat in the
 * middle, the tray in front of it and the order board on the gate.
 */

export const FLOOR = 7;

/** World point at depth r, sideways h, height y. */
export const at = (r: number, h: number, y = 0) => new THREE.Vector3((r + h) / 2, y, (r - h) / 2);

/** Rotation that makes a group's local x run left-to-right on screen and local z toward the viewer. */
export const FACE = Math.PI / 4;

/** Sizes of in-world text (world units of sprite height, before the portrait factor). */
export const TEXT = { title: 0.4, sign: 0.36, small: 0.34, tiny: 0.32 };

export const GONG = at(2, 0);
/** Where the gong's sign hangs; during sentence tasks it shows the elders' question instead. */
export const GONG_SIGN_Y = 1.9;
export const GRAND = at(3.8, 0);
export const SLOTS = map([-2.8, 0, 2.8], (h) => at(3.4, h));
export const MAT = at(6.6, 0);
export const GATE_R = 11.6;
/** The order board for courier work, hanging on the gate. */
export const BOARD = at(11.35, 0, 0.95);
export const COURIER_HOME = at(10.8, 1.4);
export const COURIER_WORK = at(8, 1.5);

/** Spots for sentence tiles: four rows of three between the slots and the tray. */
export const TILE_SPOTS = flatMap([4.8, 6, 7.2, 8.4], (r) => map([-3, 0, 3], (h) => at(r, h)));

/** Tray positions for up to four tokens, centred in front of the mat. */
export const traySpot = (i: number, count: number) => at(9.6, (i - (count - 1) / 2) * 1.8);

export const STATION_AT: Record<Station, THREE.Vector3> = {
  kiri: at(5.4, -6),
  kanan: at(5.4, 6),
  both: at(4.2, 0),
  // The elders' verdict places flank the gong at the back.
  tolak: at(1.6, 2.4),
  terima: at(1.6, -2.4),
};
