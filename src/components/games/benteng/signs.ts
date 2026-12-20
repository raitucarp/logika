import * as THREE from "three";
import { find, map, max, range, reduce, some, sortBy } from "lodash-es";
import { LIFT, toScreen } from "./frame";
import { type ScreenBox } from "./frame-boxes";
import { muzzleOf } from "./pieces-towers";
import type { Specification, TowerSpecification } from "./types";

interface OverlapsPlacedSignInput {
  box: ScreenBox;
}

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
const glyphWidth = 0.66;
const STEPS = 6;
const STEP_ROOM = 1.12;

export interface SignPlan {
  /** World height of each pad's sign centre. */
  readonly y: number[];
  /** Screen box of each pad's sign. */
  readonly boxes: ScreenBox[];
}

const overlaps = ({ screenX0, screenX1, screenY0, screenY1 }: ScreenBox, otherBox: ScreenBox) =>
  screenX0 < otherBox.screenX1 &&
  otherBox.screenX0 < screenX1 &&
  screenY0 < otherBox.screenY1 &&
  otherBox.screenY0 < screenY1;

const readTowerLength = (tower: TowerSpecification) => [...tower.glyph].length;

interface Done {
  readonly padIndex: number;
  readonly y: number;
  readonly box: ScreenBox;
}

export function planSigns(specification: Specification, textScale: number): SignPlan {
  const { pads } = specification;
  const height = SIGN_SIZE * textScale;
  const characters = max(map(specification.towers, readTowerLength)) ?? 1;
  const width = (height * (characters * glyphWidth + 0.9)) / 1.5;
  const base = (max(map(specification.towers, muzzleOf)) ?? 1.1) + SIGN_GAP + (SIGN_SIZE / 2) * (textScale - 1);
  const boxAt = ([x, z]: [number, number], y: number): ScreenBox => {
    const center = toScreen(new THREE.Vector3(x, y, z));
    return {
      screenX0: center.screenX - width / 2,
      screenX1: center.screenX + width / 2,
      screenY0: center.screenY - height / 2,
      screenY1: center.screenY + height / 2,
    };
  };
  const createHeight = (step: number) => base + (step * height * STEP_ROOM) / LIFT;
  const heights = map(range(STEPS), createHeight);
  const measurePadFrontness = (index: number) => -(pads[index][0] + pads[index][1]);
  const frontFirst = sortBy(range(pads.length), measurePadFrontness);
  const placeSignAbove = (done: Done[], index: number) => {
    const clear = (y: number) => {
      const overlapsPlacedSign = ({ box }: OverlapsPlacedSignInput) => overlaps(boxAt(pads[index], y), box);
      return !some(done, overlapsPlacedSign);
    };
    const y = find(heights, clear) ?? base;
    return [...done, { padIndex: index, y, box: boxAt(pads[index], y) }];
  };
  const hung = reduce(frontFirst, placeSignAbove, []);
  const byPad = sortBy(hung, "padIndex");
  return { y: map(byPad, "y"), boxes: map(byPad, "box") };
}
