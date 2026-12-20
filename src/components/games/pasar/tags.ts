import * as THREE from "three";
import { find, flatMap, map, range, reduce, some, sortBy } from "lodash-es";
import { screenRight, toScreen, type ScreenBox } from "./frame";

/**
 * Banned-ribbon tags: each one sits on its ribbon's arc, or slides along it
 * and away from it on screen, at the first spot that covers no stall, no letter
 * and no tag placed before it.
 */

export interface TagSpot {
  readonly sprite: THREE.Sprite;
  /** Arc of the forbidden ribbon; null for a loop, whose tag stays at `at`. */
  readonly path: THREE.Curve<THREE.Vector3> | null;
  readonly at: THREE.Vector3;
}

const ALONG = [0.5, 0.4, 0.6, 0.3, 0.7];

const createShiftRow = (up: number) => {
  const createScreenShift = (right: number) => [right, up];
  return map(range(-2.5, 2.51, 0.5), createScreenShift);
};
const readHypot = ([right, up]: number[]) => Math.hypot(right, up);
/** Screen offsets [right, up] from the arc, nearest first; each is tried at every step along it. */
const AWAY = sortBy(flatMap(range(-1.5, 1.01, 0.5), createShiftRow), readHypot);
const PAD = 0.04;

const boxAt = (point: THREE.Vector3, size: THREE.Vector3): ScreenBox => {
  const otherPoint = toScreen(point);
  return {
    screenX0: otherPoint.screenX - size.x / 2 - PAD,
    screenX1: otherPoint.screenX + size.x / 2 + PAD,
    screenY0: otherPoint.screenY - size.y / 2 - PAD,
    screenY1: otherPoint.screenY + size.y / 2 + PAD,
  };
};

const hits = ({ screenX0, screenX1, screenY0, screenY1 }: ScreenBox, otherBox: ScreenBox) =>
  screenX0 < otherBox.screenX1 &&
  otherBox.screenX0 < screenX1 &&
  screenY0 < otherBox.screenY1 &&
  otherBox.screenY0 < screenY1;

/** Spots along a path, each moved by a given number of screen units to the right and up. */
const spotsAlong =
  (path: NonNullable<TagSpot["path"]>) =>
  ([rightShift, upShift]: number[]) => {
    const shiftedPoint = (fraction: number) =>
      path
        .getPoint(fraction)
        .add(screenRight(rightShift))
        .setY(path.getPoint(fraction).y + (upShift * Math.sqrt(6)) / 2);
    return map(ALONG, shiftedPoint);
  };

interface Accumulator {
  readonly boxes: ScreenBox[];
  readonly sprites: THREE.Sprite[];
}

/** Positions the tags one after another and returns their sprites. */
export function spreadTags(tags: TagSpot[], blocked: ScreenBox[]) {
  const accumulatePlacedTags = (accumulator: Accumulator, tagSpot: TagSpot) => {
    const { at, sprite } = tagSpot;
    const { boxes } = accumulator;
    const { path } = tagSpot;
    const spots = path ? flatMap(AWAY, spotsAlong(path)) : [at];
    const isClearSpot = (spot: THREE.Vector3) => {
      const hitsSpotBox = (entry: ScreenBox) => hits(boxAt(spot, sprite.scale), entry);
      return !some([...blocked, ...boxes], hitsSpotBox);
    };
    const free = find(spots, isClearSpot) ?? spots[0];
    sprite.position.copy(free);
    return { boxes: [...boxes, boxAt(free, sprite.scale)], sprites: [...accumulator.sprites, sprite] };
  };
  const done = reduce(tags, accumulatePlacedTags, { boxes: [], sprites: [] });
  return done.sprites;
}
