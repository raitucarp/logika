import * as THREE from "three";
import { find, flatMap, map, range, reduce, some, sortBy } from "lodash-es";
import { screenRight, toScreen, type ScreenBox } from "./frame";

/**
 * Banned-ribbon tags: each one sits on its ribbon's arc, or slides along it
 * and away from it on screen, at the first spot that covers no stall, no letter
 * and no tag placed before it.
 */

export interface TagSpot {
  sprite: THREE.Sprite;
  /** Arc of the forbidden ribbon; null for a loop, whose tag stays at `at`. */
  path: THREE.Curve<THREE.Vector3> | null;
  at: THREE.Vector3;
}

const ALONG = [0.5, 0.4, 0.6, 0.3, 0.7];
/** Screen offsets [right, up] from the arc, nearest first; each is tried at every step along it. */
const AWAY = sortBy(
  flatMap(range(-1.5, 1.01, 0.5), (up) => map(range(-2.5, 2.51, 0.5), (right) => [right, up])),
  ([right, up]) => Math.hypot(right, up)
);
const PAD = 0.04;

const boxAt = (p: THREE.Vector3, size: THREE.Vector3): ScreenBox => {
  const c = toScreen(p);
  return { sx0: c.sx - size.x / 2 - PAD, sx1: c.sx + size.x / 2 + PAD, sy0: c.sy - size.y / 2 - PAD, sy1: c.sy + size.y / 2 + PAD };
};

const hits = (a: ScreenBox, b: ScreenBox) => a.sx0 < b.sx1 && b.sx0 < a.sx1 && a.sy0 < b.sy1 && b.sy0 < a.sy1;

/** Positions the tags one after another and returns their sprites. */
export function spreadTags(tags: TagSpot[], blocked: ScreenBox[]) {
  const done = reduce(
    tags,
    (acc, t) => {
      const path = t.path;
      const spots = path ? flatMap(AWAY, ([r, u]) => map(ALONG, (k) => path.getPoint(k).add(screenRight(r)).setY(path.getPoint(k).y + (u * Math.sqrt(6)) / 2))) : [t.at];
      const free = find(spots, (p) => !some([...blocked, ...acc.boxes], (b) => hits(boxAt(p, t.sprite.scale), b))) ?? spots[0];
      t.sprite.position.copy(free);
      return { boxes: [...acc.boxes, boxAt(free, t.sprite.scale)], sprites: [...acc.sprites, t.sprite] };
    },
    { boxes: [] as ScreenBox[], sprites: [] as THREE.Sprite[] }
  );
  return done.sprites;
}
