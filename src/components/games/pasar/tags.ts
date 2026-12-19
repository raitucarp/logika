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
/** Screen offsets [right, up] from the arc, nearest first; each is tried at every step along it. */
const AWAY = sortBy(
  flatMap(range(-1.5, 1.01, 0.5), (up) => map(range(-2.5, 2.51, 0.5), (right) => [right, up])),
  ([right, up]) => Math.hypot(right, up)
);
const PAD = 0.04;

const boxAt = (point: THREE.Vector3, size: THREE.Vector3): ScreenBox => {
  const otherPoint = toScreen(point);
  return { sx0: otherPoint.sx - size.x / 2 - PAD, sx1: otherPoint.sx + size.x / 2 + PAD, sy0: otherPoint.sy - size.y / 2 - PAD, sy1: otherPoint.sy + size.y / 2 + PAD };
};

const hits = ({ sx0, sx1, sy0, sy1 }: ScreenBox, b: ScreenBox) => sx0 < b.sx1 && b.sx0 < sx1 && sy0 < b.sy1 && b.sy0 < sy1;

/** Positions the tags one after another and returns their sprites. */
export function spreadTags(tags: TagSpot[], blocked: ScreenBox[]) {
  const done = reduce(
    tags,
    (acc: { readonly boxes: ScreenBox[]; readonly sprites: THREE.Sprite[] }, tagSpot) => {
      const { at, sprite } = tagSpot;
      const { boxes } = acc;
      const { path } = tagSpot;
      const spots = path ? flatMap(AWAY, ([r, u]) => map(ALONG, (k) => path.getPoint(k).add(screenRight(r)).setY(path.getPoint(k).y + (u * Math.sqrt(6)) / 2))) : [at];
      const free = find(spots, (spot) => !some([...blocked, ...boxes], (entry) => hits(boxAt(spot, sprite.scale), entry))) ?? spots[0];
      sprite.position.copy(free);
      return { boxes: [...boxes, boxAt(free, sprite.scale)], sprites: [...acc.sprites, sprite] };
    },
    { boxes: [], sprites: [] }
  );
  return done.sprites;
}
