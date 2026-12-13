import * as THREE from "three";
import { find, map, max, range, reduce, some, sortBy } from "lodash-es";
import { LIFT, toScreen, type ScreenBox } from "./frame";
import { muzzleOf } from "./pieces-towers";
import type { Spec } from "./types";

/**
 * Portrait sign plan. Signs there are far larger than the tiles, so two
 * towers on neighbouring pads would hide each other's glyph. Every sign hangs
 * at the level's tallest muzzle; going from the front pads to the back, each
 * one rises a step at a time until it clears the signs already hung.
 */

/** World height of a tower sign and its centre above the muzzle (see `makeTowerModel`). */
const SIGN_SIZE = 0.38;
const SIGN_GAP = 0.32;
/** Generous glyph width in em; a text sprite adds 0.9 em of padding and is 1.5 em tall. */
const EM = 0.66;
const STEPS = 6;
const STEP_ROOM = 1.12;

export interface SignPlan {
  /** World height of each pad's sign centre. */
  y: number[];
  /** Screen box of each pad's sign. */
  boxes: ScreenBox[];
}

const overlaps = (a: ScreenBox, b: ScreenBox) => a.sx0 < b.sx1 && b.sx0 < a.sx1 && a.sy0 < b.sy1 && b.sy0 < a.sy1;

export function planSigns(spec: Spec, k: number): SignPlan {
  const h = SIGN_SIZE * k;
  const chars = max(map(spec.towers, (t) => [...t.glyph].length)) ?? 1;
  const w = (h * (chars * EM + 0.9)) / 1.5;
  const base = (max(map(spec.towers, muzzleOf)) ?? 1.1) + SIGN_GAP + (SIGN_SIZE / 2) * (k - 1);
  const boxAt = ([x, z]: [number, number], y: number): ScreenBox => {
    const c = toScreen(new THREE.Vector3(x, y, z));
    return { sx0: c.sx - w / 2, sx1: c.sx + w / 2, sy0: c.sy - h / 2, sy1: c.sy + h / 2 };
  };
  const heights = map(range(STEPS), (s) => base + (s * h * STEP_ROOM) / LIFT);
  const frontFirst = sortBy(range(spec.pads.length), (i) => -(spec.pads[i][0] + spec.pads[i][1]));
  const hung = reduce(
    frontFirst,
    (done, i) => {
      const clear = (y: number) => !some(done, (d) => overlaps(boxAt(spec.pads[i], y), d.box));
      const y = find(heights, clear) ?? base;
      return [...done, { i, y, box: boxAt(spec.pads[i], y) }];
    },
    [] as { i: number; y: number; box: ScreenBox }[]
  );
  const byPad = sortBy(hung, "i");
  return { y: map(byPad, "y"), boxes: map(byPad, "box") };
}
