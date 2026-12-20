import * as THREE from "three";
import { match } from "ts-pattern";

/**
 * Screen-space helpers and the camera framing on the playable items only
 * (harbours, their signs and the two panels; scenery may be cropped). The
 * framing works in CSS pixels: it keeps the HUD band at the top and the
 * band of the "Peta babak" / "Ulangi babak" buttons at the bottom free.
 */

const SQUARE_ROOT_OF_TWO = Math.SQRT2;
const SQUARE_ROOT_OF_SIX = Math.sqrt(6);
/** Free room round the framed items, in CSS px. */
const EDGE = 6;

interface ScreenPoint {
  readonly screenX: number;
  readonly screenY: number;
}

/** Screen offset of a world point for the true-isometric camera (x right, y up). */
export const toScreen = ({ x, z, y }: THREE.Vector3): ScreenPoint => ({
  screenX: (x - z) / SQUARE_ROOT_OF_TWO,
  screenY: (2 * y - x - z) / SQUARE_ROOT_OF_SIX,
});

/** World offset (on the ground) that moves a point `s` units to the right on screen. */
export const screenRight = (offset: number) =>
  new THREE.Vector3(offset / SQUARE_ROOT_OF_TWO, 0, -offset / SQUARE_ROOT_OF_TWO);

/** World point at height `y` shown at a screen offset. */
export const fromScreen = (screenX: number, screenY: number, y: number) =>
  new THREE.Vector3(
    (SQUARE_ROOT_OF_TWO * screenX + 2 * y - SQUARE_ROOT_OF_SIX * screenY) / 2,
    y,
    (2 * y - SQUARE_ROOT_OF_SIX * screenY - SQUARE_ROOT_OF_TWO * screenX) / 2
  );

/** Ground point (y = 0) shown at a screen offset. */
const groundAt = (screenX: number, screenY: number) => ({
  x: (SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
  z: (-SQUARE_ROOT_OF_TWO * screenX - SQUARE_ROOT_OF_SIX * screenY) / 2,
});

/** A rectangle in screen units (y up). */
export interface ScreenBox {
  readonly screenX0: number;
  readonly screenX1: number;
  readonly screenY0: number;
  readonly screenY1: number;
}

/** Portrait canvases (the stage widens their view) start below this aspect. */
export const isTall = (width: number, height: number) => width / Math.max(1, height) < 1.1;

/**
 * Bands kept free, in CSS px: the HUD (title and chips wrap to two rows each
 * on phones, one row each on tablets) and the overlay buttons at the bottom.
 */
export const bandsOf = (width: number, height: number) => {
  const isTallWidth = () => isTall(width, height);
  const whenTallWidth = () => (width < 500 ? 108 : 84);
  const otherwiseTop = () => Math.round(0.16 * height);
  return { top: match(width).when(isTallWidth, whenTallWidth).otherwise(otherwiseTop), bottom: 52 };
};

/**
 * Camera view that shows the box as large as fits between the bands: the
 * ground point at the canvas centre, the half height handed to the stage
 * (which widens it again on portrait canvases) and the CSS px per screen unit.
 */
export function frameView(box: ScreenBox, width: number, height: number) {
  const { screenX1, screenX0, screenY1, screenY0 } = box;
  const { top, bottom } = bandsOf(width, height);
  const ppu = Math.min(
    (width - 2 * EDGE) / Math.max(0.1, screenX1 - screenX0),
    (height - top - bottom - 2 * EDGE) / Math.max(0.1, screenY1 - screenY0)
  );
  const screenY = (screenY0 + screenY1) / 2 + (top - bottom) / (2 * ppu);
  const half = height / (2 * ppu);
  return {
    center: groundAt((screenX0 + screenX1) / 2, screenY),
    half: isTall(width, height) ? (half * (width / height)) / 1.25 : half,
    ppu,
  };
}
