import * as THREE from "three";
import { map, max } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeMarker, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine/types";
import type { BeadKit } from "./beads";
import { ROWS } from "./board";
import { fromScreen, LIFT, screenBox, type ScreenBox } from "./frame";
import { markText, type Look, restyle } from "./look";
import { makeTowerModel } from "./pieces-towers";
import { fill } from "./rules";
import type { Labels, TowerSpec } from "./types";

/**
 * Where towers are chosen (keys 1–6): on wide screens a harbour pier in front
 * of the island; on portrait phones a grid of floating cards under it, up to
 * three per row, each tag without the key number.
 */

const STEP = 1.75;
const PIER_Z = ROWS + 0.9;
const DECK_Y = -0.12;
/** Portrait cards: columns, height above the sea, gaps and deck size (screen units). */
const CARD_COLS = 3;
const CARD_Y = 0.9;
const GAP = 0.22;
const DECK_H = 0.12;
const DECK_SCREEN = 0.62;
/** World heights of the pier tags and the portrait card tags (before the look's text multiplier). */
const PIER_TAG = 0.38;
const TOUCH_TAG = 0.4;
/** Screen height of one unit of local depth on a deck turned 45° (it then reads as an upright rectangle). */
const DEPTH_SHOWN = LIFT / Math.SQRT2;
/** A unit deck block is this wide once its bevel is added. */
const BEVEL_GROWTH = 1.1;

export interface ShopItem {
  readonly group: THREE.Group;
  readonly tag: THREE.Sprite;
  readonly spec: TowerSpec;
}

export interface Shop {
  readonly items: ShopItem[];
  readonly select: (index: number | null) => void;
  readonly refresh: (coins: number) => void;
  /** Lays the shop out for a look (in portrait the cards go under `above`) and returns its screen box. */
  readonly layout: (look: Look, above: ScreenBox) => ScreenBox;
}

export const towerName = (spec: TowerSpec, labels: Labels) =>
  fill(
    match(spec.kind)
      .with("number", () => labels.nameNumber)
      .with("word", () => labels.nameWord)
      .with("stream", () => labels.nameStream)
      .exhaustive(),
    { glyph: spec.glyph }
  );

export function buildShop(root: THREE.Object3D, towers: TowerSpec[], palette: GamePalette, kit: BeadKit, labels: Labels): Shop {
  const { clay, ink, inkSoft, paper, gold } = palette;
  const width = towers.length * STEP + 0.4;
  const pier = makeBlock(width, 0.18, 1.3, { color: clay, halftone: 0.45, ink }, 0.1);
  pier.position.set(0.6 + ((towers.length - 1) * STEP) / 2, DECK_Y - 0.18, PIER_Z);
  const posts = map(towers, (_, index) => {
    const post = makeBlock(0.16, 0.7, 0.16, { color: inkSoft }, 0.04);
    post.position.set(0.6 + index * STEP - STEP / 2 + 0.05, -0.85, PIER_Z + 0.5);
    return post;
  });
  root.add(pier, ...posts);

  const tagOf = (text: string, y: number, size: number) => {
    const tag = makeTextSprite(text, { background: paper, border: ink, size });
    tag.position.y = y;
    return markText(tag);
  };
  const cards = map(towers, (spec, index) => {
    const model = makeTowerModel(spec, palette, kit, false);
    model.group.scale.setScalar(0.72);
    const group = pickable(new THREE.Group(), { shop: index });
    const y = model.muzzle * 0.72 + 0.42;
    const tag = tagOf(fill(labels.shopTag, { key: index + 1, glyph: spec.glyph, cost: spec.cost }), y, PIER_TAG);
    const touch = tagOf(fill(labels.shopTagTouch, { glyph: spec.glyph, cost: spec.cost }), y, TOUCH_TAG);
    touch.material.depthTest = false;
    const deck = makeBlock(1, DECK_H, 1, { color: clay, halftone: 0.45, ink }, 0.08);
    deck.castShadow = false;
    deck.rotation.y = Math.PI / 4;
    deck.position.y = -DECK_H;
    group.add(model.group, tag, touch, deck);
    root.add(group);
    return { item: { group, tag, spec }, touch, deck, home: new THREE.Vector3(0.6 + index * STEP, DECK_Y, PIER_Z) };
  });
  const items = map(cards, "item");

  const marker = makeMarker(gold, 0.6);
  marker.visible = false;
  root.add(marker);
  const chosen: { index: number | null } = { index: null };
  const select = (index: number | null) => {
    chosen.index = index;
    marker.visible = index !== null;
    if (index !== null) marker.position.copy(items[index].group.position).setY(items[index].group.position.y + 0.03);
  };

  const layout = (look: Look, { sx0, sx1, sy0 }: ScreenBox): ScreenBox => {
    [pier, ...posts].forEach((mesh) => (mesh.visible = !look.isPortrait));
    cards.forEach(({ item, touch, deck }) => {
      Object.assign(item.tag, { visible: !look.isPortrait });
      Object.assign(touch, { visible: look.isPortrait });
      deck.visible = false;
      item.group.position.set(0, 0, 0);
      restyle(item.group, look.text);
    });
    if (!look.isPortrait) {
      cards.forEach(({ item, home }) => item.group.position.copy(home));
      select(chosen.index);
      return screenBox([pier, ...map(items, "group")]);
    }
    const sizes = map(cards, ({ item }) => screenBox([item.group]));
    const cw = (max(map(sizes, ({ sx1, sx0 }) => sx1 - sx0)) ?? 1) + GAP;
    const up = max(map(sizes, "sy1")) ?? 1;
    const down = DECK_SCREEN / 2 + DECK_H * LIFT;
    const cols = Math.min(CARD_COLS, cards.length);
    const midX = (sx0 + sx1) / 2;
    cards.forEach(({ item, deck }, index) => {
      const row = Math.floor(index / cols);
      const inRow = Math.min(cols, cards.length - row * cols);
      const sx = midX + ((index % cols) - (inRow - 1) / 2) * cw;
      const sy = sy0 - GAP - up - row * (up + down + GAP);
      item.group.position.copy(fromScreen(sx, sy, CARD_Y));
      deck.scale.set((cw - GAP) / BEVEL_GROWTH, 1, DECK_SCREEN / DEPTH_SHOWN / BEVEL_GROWTH);
      deck.visible = true;
    });
    select(chosen.index);
    return screenBox(map(items, "group"));
  };

  return {
    items,
    select,
    refresh: (coins) =>
      cards.forEach(({ item, touch }) => {
        item.tag.material.opacity = touch.material.opacity = coins >= item.spec.cost ? 1 : 0.45;
      }),
    layout,
  };
}
