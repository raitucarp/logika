import * as THREE from "three";
import { flatMap, map, max, once, reduce, sortBy, uniqBy } from "lodash-es";
import { CROWN_Y } from "./cabinet";
import { cordCurve } from "./cords";
import { fitTag, ITEM_TOP, type Tag } from "./fixtures";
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
  rect: Rect;
  badge?: boolean;
  /** Screen shift to the slot just under the thing (tags only). */
  under?: number;
  /** Raises the label by `up` screen units. */
  lift: (up: number) => void;
}

const rectAt = (c: THREE.Vector3, s: THREE.Vector3): Rect => {
  const p = toScreen(c);
  return { x0: p.sx - s.x / 2, x1: p.sx + s.x / 2, y0: p.sy - s.y / 2, y1: p.sy + s.y / 2 };
};
const hits = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const raised = (r: Rect, up: number): Rect => ({ ...r, y0: r.y0 + up, y1: r.y1 + up });
const meshesUnder = (o: THREE.Object3D): THREE.Object3D[] => [...(o instanceof THREE.Mesh ? [o] : []), ...flatMap(o.children, meshesUnder)];
const asBox = (r: Rect): ScreenBox => ({ sx0: r.x0, sx1: r.x1, sy0: r.y0, sy1: r.y1 });

/** Screen lift that clears `r` of every rect in `taken`, stepping just above each one it still covers. */
const clearLift = (r: Rect, taken: Rect[], pad: number, up = 0, tries = 16): number => {
  const hit = taken.find((t) => hits(raised(r, up), t));
  return !hit || tries === 0 ? up : clearLift(r, taken, pad, hit.y1 + pad - r.y0, tries - 1);
};

export function createRoom(spec: Spec, scene: SceneHandles) {
  const cabs = [...scene.cabinets.values()];
  const stand = ([x, z]: Tile) => new THREE.Vector3(x, standY(spec, [x, z]), z);
  const homes = uniqBy([...map(spec.cabinets, "at"), ...(spec.spots ?? [])], (t) => t.join(","));
  const anchors = [...map(homes, (t) => stand(t).setY(stand(t).y + CROWN_Y)), ...map(spec.items, ({ at: [x, z] }) => new THREE.Vector3(x, ITEM_TOP, z))];
  /** The highest point of every cord a cabinet might pull. */
  const peaks = flatMap(anchors.slice(0, homes.length), (a) =>
    map(
      anchors.filter((b) => b.distanceTo(a) > 0.01),
      (b) => toScreen(cordCurve(a, b).getPoint(0.5))
    )
  );
  const tags: { tag: Tag; group: THREE.Object3D }[] = [
    ...map([...scene.items.values()], (it) => ({ tag: it.tag, group: it.group })),
    { tag: scene.lamp.tag, group: scene.lamp.group },
    { tag: scene.stone.tag, group: scene.stone.group },
  ];
  /** Fruits, lamp, stone and pedestals never move: measure their meshes once. */
  const still = once(() => screenBox(flatMap([...map(tags, "group"), ...map(scene.spots, "group")], meshesUnder)));
  const state = { badges: [] as Rect[] };

  const floorRects = (h: number) =>
    map(scene.hall.texts, (m) => {
      const height = (m.geometry as THREE.PlaneGeometry).parameters.height;
      m.scale.setScalar(h > 0 ? h / (height * FLAT) : 1);
      const b = screenBox([m]);
      return { x0: b.sx0, x1: b.sx1, y0: b.sy0, y1: b.sy1 };
    });

  /** Sets every room label `h` high and spreads them (0: everything as built), keeping things' hearts `clear` if asked. */
  const size = (h: number, clear = false) => {
    const floor = floorRects(h);
    const tagLabels = map(tags, ({ tag, group }): Label => {
      fitTag(tag, h);
      const under = -(STEP * tag.foot + h + FOOTPRINT + PAD * h);
      return { rect: rectAt(group.position.clone().setY(tag.sprite.position.y), tag.sprite.scale), under, lift: (up) => fitTag(tag, h, up * UP) };
    });
    const badgeLabels = map(cabs, (c, i): Label => {
      c.plaque.setBadge(h);
      const home = stand(spec.cabinets[i].at);
      const rect = rectAt(home.setY(home.y + c.plaque.badge.position.y), c.plaque.badge.scale);
      return { rect, badge: true, lift: (up) => c.plaque.setBadge(h, up * UP) };
    });
    state.badges = [];
    if (h <= 0) return;
    // Where there is room, the heart of every cabinet and fruit stays clear, so a tap there reaches the thing itself.
    const cores = clear
      ? [
          ...map(spec.cabinets, (c) => rectAt(stand(c.at).setY(stand(c.at).y + 0.7), new THREE.Vector3(CORE, 3 * CORE, 1))),
          ...map(spec.items, ({ at: [x, z] }) => rectAt(new THREE.Vector3(x, 0.2, z), new THREE.Vector3(CORE, CORE, 1))),
        ]
      : [];
    const placed = reduce(
      sortBy([...tagLabels, ...badgeLabels], (l) => l.rect.y0),
      (acc, l) => {
        const free = (up: number) => !acc.taken.some((t) => hits(raised(l.rect, up), t));
        const r = raised(l.rect, free(0) || l.under === undefined || !free(l.under) ? clearLift(l.rect, acc.taken, PAD * h) : l.under);
        l.lift(r.y0 - l.rect.y0);
        return { taken: [...acc.taken, r], badges: l.badge ? [...acc.badges, r] : acc.badges };
      },
      { taken: [...floor, ...cores], badges: [] as Rect[] }
    );
    state.badges = placed.badges;
  };

  /** Screen box of the playable things and their labels. */
  const box = (): ScreenBox => {
    const width = max(map(cabs, (c) => c.plaque.badge.scale.x)) ?? 0;
    const height = cabs[0]?.plaque.badge.scale.y ?? 0;
    // Every place a cabinet may stand (pedestals included), with room for a badge above it there.
    const cabinetPoints = flatMap(homes, (t) => {
      const p = stand(t);
      const badge = toScreen(p.clone().setY(p.y + badgeY(height)));
      return [
        ...flatMap([-HALF, HALF], (dx) => flatMap([-HALF, HALF], (dz) => map([p.y, p.y + CROWN_Y], (y) => toScreen(new THREE.Vector3(p.x + dx, y, p.z + dz))))),
        { sx: badge.sx - width / 2, sy: badge.sy - height / 2 },
        { sx: badge.sx + width / 2, sy: badge.sy + height / 2 },
      ];
    });
    const words = [...map(tags, ({ tag }) => tag.sprite), ...scene.hall.texts];
    const moving = unionBox(screenBox(words, [...cabinetPoints, ...peaks]), still());
    return reduce(state.badges, (b, r) => unionBox(b, asBox(r)), moving);
  };

  return { size, box };
}
