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
  readonly y: number[];
  /** Screen box of each pad's sign. */
  readonly boxes: ScreenBox[];
}

const overlaps = ({ sx0, sx1, sy0, sy1 }: ScreenBox, otherBox: ScreenBox) => sx0 < otherBox.sx1 && otherBox.sx0 < sx1 && sy0 < otherBox.sy1 && otherBox.sy0 < sy1;

export function planSigns(spec: Spec, k: number): SignPlan {
  const { pads } = spec;
  const height = SIGN_SIZE * k;
  const chars = max(map(spec.towers, (tower) => [...tower.glyph].length)) ?? 1;
  const width = (height * (chars * EM + 0.9)) / 1.5;
  const base = (max(map(spec.towers, muzzleOf)) ?? 1.1) + SIGN_GAP + (SIGN_SIZE / 2) * (k - 1);
  const boxAt = ([x, z]: [number, number], y: number): ScreenBox => {
    const c = toScreen(new THREE.Vector3(x, y, z));
    return { sx0: c.sx - width / 2, sx1: c.sx + width / 2, sy0: c.sy - height / 2, sy1: c.sy + height / 2 };
  };
  const heights = map(range(STEPS), (s) => base + (s * height * STEP_ROOM) / LIFT);
  const frontFirst = sortBy(range(pads.length), (index) => -(pads[index][0] + pads[index][1]));
  const hung = reduce(
    frontFirst,
    (done: { readonly i: number; readonly y: number; readonly box: ScreenBox }[], index) => {
      const clear = (y: number) => !some(done, ({ box }) => overlaps(boxAt(pads[index], y), box));
      const y = find(heights, clear) ?? base;
      return [...done, { i: index, y, box: boxAt(pads[index], y) }];
    },
    []
  );
  const byPad = sortBy(hung, "i");
  return { y: map(byPad, "y"), boxes: map(byPad, "box") };
}
