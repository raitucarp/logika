import * as THREE from "three";
import { flatMap, map, max, once, reduce, sortBy, uniqBy } from "lodash-es";
import { CROWN_Y } from "./cabinet";
import { cordCurve } from "./cords";
import { fitTag, type Tag } from "./fixtures";
import { screenBox, toScreen, unionBox, type ScreenBox } from "./frame";
import { badgeY } from "./plaque";
import { standY, type SceneHandles } from "./scene";
import type { Spec, Tile } from "./types";

/**
 * The hall's own words: fruit tags, lamp and stone signs and cabinet badges
 * set to one height (floor words as high on screen), then placed lowest on
 * screen first: above their thing, else (tags) just under it, else nudged up
 * until none covers another, a floor word or (if asked) a thing's heart.
 * Also the screen box of the playable things, with cabinets measured where
 * they may stand rather than as they animate.
 */

/** On-screen height of a flat floor word per unit of its world height. */
const FLAT = 1 / Math.sqrt(3);
/** World lift per unit of screen lift. */
const UP = Math.sqrt(6) / 2;
/** Cabinet half footprint (crown and mirror ring). */
const HALF = 0.62;
/** Screen rise per unit of world height. */
const STEP = 2 / Math.sqrt(6);
/** Screen depth of a fruit mat, lamp base or stone slab below its centre. */
const FOOTPRINT = 0.27;
/** Width of the patch (screen units) kept clear at the heart of each cabinet and fruit. */
const CORE = 0.3;
/** Air between two labels, as a share of the text height. */
const PAD = 0.12;

type Rect = Record<"x0" | "x1" | "y0" | "y1", number>;

interface Label {
  readonly rect: Rect;
  readonly isBadge?: boolean;
  /** Screen shift to the slot just under the thing (tags only). */
  readonly under?: number;
  /** Raises the label by `up` screen units. */
  readonly lift: (up: number) => void;
}

const rectAt = (point: THREE.Vector3, otherPoint: THREE.Vector3): Rect => {
  const p = toScreen(point);
  return { x0: p.sx - otherPoint.x / 2, x1: p.sx + otherPoint.x / 2, y0: p.sy - otherPoint.y / 2, y1: p.sy + otherPoint.y / 2 };
};
const hits = ({ x0, x1, y0, y1 }: Rect, otherRect: Rect) => x0 < otherRect.x1 && otherRect.x0 < x1 && y0 < otherRect.y1 && otherRect.y0 < y1;
const raised = (rect: Rect, up: number): Rect => ({ ...rect, y0: rect.y0 + up, y1: rect.y1 + up });
const meshesUnder = (node: THREE.Object3D): THREE.Object3D[] => [...(node instanceof THREE.Mesh ? [node] : []), ...flatMap(node.children, meshesUnder)];
const asBox = ({ x0, x1, y0, y1 }: Rect): ScreenBox => ({ sx0: x0, sx1: x1, sy0: y0, sy1: y1 });

/** Screen lift that clears `r` of every rect in `taken`, stepping just above each one it still covers. */
const clearLift = (rect: Rect, taken: Rect[], pad: number, up = 0, tries = 16): number => {
  const hit = taken.find((candidateRect) => hits(raised(rect, up), candidateRect));
  return !hit || tries === 0 ? up : clearLift(rect, taken, pad, hit.y1 + pad - rect.y0, tries - 1);
};

export function createRoom(spec: Spec, scene: SceneHandles) {
  const { anchorOf, lamp, stone, hall } = scene;
  const { cabinets, spots, items } = spec;
  const cabs = [...scene.cabinets.values()];
  const stand = ([x, z]: Tile) => new THREE.Vector3(x, standY(spec, [x, z]), z);
  const homes = uniqBy([...map(cabinets, "at"), ...(spots ?? [])], (tile) => tile.join(","));
  /** The highest point of every cord a cabinet might pull (fruit ends sit above their tags). */
  const peaks = () => {
    const anchors = [...map(homes, (tile) => stand(tile).setY(stand(tile).y + CROWN_Y)), ...map(items, ({ id }) => anchorOf(id))];
    return flatMap(anchors.slice(0, homes.length), (anchor) => map(anchors.filter((point) => point.distanceTo(anchor) > 0.01), (point) => toScreen(cordCurve(anchor, point).getPoint(0.5))));
  };
  const tags: { tag: Tag; group: THREE.Object3D }[] = [...scene.items.values(), lamp, stone];
  /** Fruits, lamp, stone and pedestals never move: measure their meshes once. */
  const still = once(() => screenBox(flatMap([...map(tags, "group"), ...map(scene.spots, "group")], meshesUnder)));
  const state: { badges: Rect[] } = { badges: [] };

  const floorRects = (h: number) =>
    map(hall.texts, (text) => {
      const { height } = text.geometry.parameters;
      text.scale.setScalar(h > 0 ? h / (height * FLAT) : 1);
      const box = screenBox([text]);
      return { x0: box.sx0, x1: box.sx1, y0: box.sy0, y1: box.sy1 };
    });

  /** Sets every room label `h` high and spreads them (0: everything as built), keeping things' hearts `clear` if asked. */
  const size = (height: number, isClear = false) => {
    const floor = floorRects(height);
    const tagLabels = map(tags, ({ tag, group }): Label => {
      fitTag(tag, height);
      const under = -(STEP * tag.foot + height + FOOTPRINT + PAD * height);
      return { rect: rectAt(group.position.clone().setY(tag.sprite.position.y), tag.sprite.scale), under, lift: (up) => fitTag(tag, height, up * UP) };
    });
    const badgeLabels = map(cabs, ({ plaque }, index): Label => {
      plaque.setBadge(height);
      const home = stand(cabinets[index].at);
      const rect = rectAt(home.setY(home.y + plaque.badge.position.y), plaque.badge.scale);
      return { rect, isBadge: true, lift: (up) => plaque.setBadge(height, up * UP) };
    });
    state.badges = [];
    if (height <= 0) return;
    // Where there is room, the heart of every cabinet and fruit stays clear, so a tap there reaches the thing itself.
    const cores = isClear
      ? [
          ...map(cabinets, ({ at }) => rectAt(stand(at).setY(stand(at).y + 0.7), new THREE.Vector3(CORE, 3 * CORE, 1))),
          ...map(items, ({ at: [x, z] }) => rectAt(new THREE.Vector3(x, 0.2, z), new THREE.Vector3(CORE, CORE, 1))),
        ]
      : [];
    const placed = reduce(
      sortBy([...tagLabels, ...badgeLabels], ({ rect }) => rect.y0),
      ({ taken, badges }: { readonly taken: Rect[]; readonly badges: Rect[] }, label) => {
        const { under, isBadge } = label;
        const free = (up: number) => !taken.some((rect) => hits(raised(label.rect, up), rect));
        const currentRect = raised(label.rect, free(0) || under === undefined || !free(under) ? clearLift(label.rect, taken, PAD * height) : under);
        label.lift(currentRect.y0 - label.rect.y0);
        return { taken: [...taken, currentRect], badges: isBadge ? [...badges, currentRect] : badges };
      },
      { taken: [...floor, ...cores], badges: [] }
    );
    state.badges = placed.badges;
  };

  /** Screen box of every place a cabinet may stand (pedestals included), with room for a badge above it there. */
  const homeBoxes = (): ScreenBox[] => {
    const width = max(map(cabs, ({ plaque }) => plaque.badge.scale.x)) ?? 0;
    const height = cabs[0]?.plaque.badge.scale.y ?? 0;
    return map(homes, (tile) => {
      const point = stand(tile);
      const badge = toScreen(point.clone().setY(point.y + badgeY(height)));
      return screenBox(
        [],
        [
          ...flatMap([-HALF, HALF], (dx) => flatMap([-HALF, HALF], (dz) => map([point.y, point.y + CROWN_Y], (y) => toScreen(new THREE.Vector3(point.x + dx, y, point.z + dz))))),
          { sx: badge.sx - width / 2, sy: badge.sy - height / 2 },
          { sx: badge.sx + width / 2, sy: badge.sy + height / 2 },
        ]
      );
    });
  };

  /** Screen box of the playable things and their labels. */
  const box = (): ScreenBox => {
    const words = [...map(tags, ({ tag }) => tag.sprite), ...hall.texts];
    const moving = reduce([...homeBoxes(), still()], unionBox, screenBox(words, peaks()));
    return reduce(state.badges, (badge, rect) => unionBox(badge, asBox(rect)), moving);
  };

  return { size, box, homeBoxes };
}
