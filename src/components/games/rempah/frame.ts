import * as THREE from "three";
import { match } from "ts-pattern";

/**
 * Screen-space helpers and the camera framing on the playable items only
 * (harbours, their signs and the two panels; scenery may be cropped). The
 * framing works in CSS pixels: it keeps the HUD band at the top and the
 * band of the "Peta babak" / "Ulangi babak" buttons at the bottom free.
 */

const S2 = Math.SQRT2;
const S6 = Math.sqrt(6);
/** Free room round the framed items, in CSS px. */
const EDGE = 6;

interface ScreenPoint {
  readonly sx: number;
  readonly sy: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = ({ x, z, y }: THREE.Vector3): ScreenPoint => ({ sx: (x - z) / S2, sy: (2 * y - x - z) / S6 });

/** World offset (on the ground) that moves a point `s` units to the right on screen. */
export const screenRight = (s: number) => new THREE.Vector3(s / S2, 0, -s / S2);

/** World point at height `y` shown at a screen offset. */
export const fromScreen = (sx: number, sy: number, y: number) =>
  new THREE.Vector3((S2 * sx + 2 * y - S6 * sy) / 2, y, (2 * y - S6 * sy - S2 * sx) / 2);

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (sx: number, sy: number) => ({ x: (S2 * sx - S6 * sy) / 2, z: (-S2 * sx - S6 * sy) / 2 });

/** A rectangle in screen units (y up). */
export interface ScreenBox {
  readonly sx0: number;
  readonly sx1: number;
  readonly sy0: number;
  readonly sy1: number;
}

/** Portrait canvases (the stage widens their view) start below this aspect. */
export const isTall = (width: number, height: number) => width / Math.max(1, height) < 1.1;

/**
 * Bands kept free, in CSS px: the HUD (title and chips wrap to two rows each
 * on phones, one row each on tablets) and the overlay buttons at the bottom.
 */
export const bandsOf = (width: number, height: number) => ({ top: match(width)
  .when(() => isTall(width, height), () => width < 500 ? 108 : 84)
  .otherwise(() => Math.round(0.16 * height)), bottom: 52 });

/**
 * Camera view that shows the box as large as fits between the bands: the
 * ground point at the canvas centre, the half height handed to the stage
 * (which widens it again on portrait canvases) and the CSS px per screen unit.
 */
export function frameView(box: ScreenBox, width: number, height: number) {
  const { sx1, sx0, sy1, sy0 } = box;
  const { top, bottom } = bandsOf(width, height);
  const ppu = Math.min((width - 2 * EDGE) / Math.max(0.1, sx1 - sx0), (height - top - bottom - 2 * EDGE) / Math.max(0.1, sy1 - sy0));
  const sy = (sy0 + sy1) / 2 + (top - bottom) / (2 * ppu);
  const half = height / (2 * ppu);
  return { center: groundAt((sx0 + sx1) / 2, sy), half: isTall(width, height) ? (half * (width / height)) / 1.25 : half, ppu };
}
