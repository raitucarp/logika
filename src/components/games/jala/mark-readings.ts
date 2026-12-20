import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { grown, type TextFit } from "./fit";
import { toScreen } from "./layout";

export type Box = ReturnType<typeof boxOf>;

/**
 * What a cast leaves behind on its crossing: a buoy with the ripple reading
 * (empty net), a reef rock (torn net) or a tick (caught). Kept per crossing so
 * hovering it can re-explain what happened there. Every reading of a flat
 * bay is shown while, capped to the gap between neighbours, it stays
 * readable. Otherwise (three-number readings of a layered bay, or a small
 * canvas) the readings are sparse: only the newest one and the one under
 * the pointer or aim are shown, at full size, slid sideways (or lifted) if
 * needed to clear the axis signs.
 */
export type MarkKind = "miss" | "reef" | "caught";

export const READING = 0.22;

/** Screen height of the reading's centre above its crossing (it grows upward from the flag). */
export const readingScreenY = (height: number) => Math.max(0.474, 0.36 + height / 2);

/** Neighbouring readings sit 0.41 screen units apart: all of them shown, none is taller than this. */
export const READING_CAP = 0.4;

/** Screen height of a reading's top edge above its crossing (at most). */
export const readingTop = (fit: TextFit) => {
  const height = READING * grown(READING, fit);
  return readingScreenY(height) + height / 2;
};

/** Screen box of a sprite placed directly in a group at the origin. */
export const boxOf = ({ position, scale }: THREE.Sprite) => {
  const center = toScreen(position.x, position.y, position.z);
  return {
    x0: center.screenX - scale.x / 2,
    x1: center.screenX + scale.x / 2,
    y0: center.screenY - scale.y / 2,
    y1: center.screenY + scale.y / 2,
  };
};

const listBothSides = (index: number) => [index * 0.2, -index * 0.2];

const listShiftsAtHeight = (shiftY: number) => {
  const createShift = (shiftX: number) => [shiftX, shiftY];
  return map([0, ...flatMap(range(1, 13), listBothSides)], createShift);
};

/** Sideways first, then lifted: screen offsets [dx, dy] tried in turn. */
export const SHIFTS = flatMap([0, 0.3, 0.6, 0.9, 1.2, -0.3], listShiftsAtHeight);
