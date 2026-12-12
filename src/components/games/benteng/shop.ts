import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeMarker, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine/types";
import type { BeadKit } from "./beads";
import { ROWS } from "./board";
import { makeTowerModel } from "./pieces-towers";
import { fill } from "./rules";
import type { Labels, TowerSpec } from "./types";

/** The harbour pier in front of the island where towers are chosen (keys 1–6). */

const STEP = 1.75;
const PIER_Z = ROWS + 0.9;
const DECK_Y = -0.12;

export interface ShopItem {
  group: THREE.Group;
  tag: THREE.Sprite;
  spec: TowerSpec;
}

export interface Shop {
  items: ShopItem[];
  select: (index: number | null) => void;
  refresh: (coins: number) => void;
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
  const width = towers.length * STEP + 0.4;
  const pier = makeBlock(width, 0.18, 1.3, { color: palette.clay, halftone: 0.45, ink: palette.ink }, 0.1);
  pier.position.set(0.6 + ((towers.length - 1) * STEP) / 2, DECK_Y - 0.18, PIER_Z);
  const posts = map(towers, (_, i) => {
    const post = makeBlock(0.16, 0.7, 0.16, { color: palette.inkSoft }, 0.04);
    post.position.set(0.6 + i * STEP - STEP / 2 + 0.05, -0.85, PIER_Z + 0.5);
    return post;
  });
  root.add(pier, ...posts);

  const items = map(towers, (spec, i) => {
    const model = makeTowerModel(spec, palette, kit, false);
    model.group.scale.setScalar(0.72);
    const group = pickable(new THREE.Group(), { shop: i });
    group.add(model.group);
    group.position.set(0.6 + i * STEP, DECK_Y, PIER_Z);
    const tag = makeTextSprite(fill(labels.shopTag, { key: i + 1, glyph: spec.glyph, cost: spec.cost }), {
      background: palette.paper,
      border: palette.ink,
      size: 0.34,
    });
    tag.position.y = model.muzzle * 0.72 + 0.42;
    group.add(tag);
    root.add(group);
    return { group, tag, spec };
  });

  const marker = makeMarker(palette.gold, 0.6);
  marker.visible = false;
  root.add(marker);

  return {
    items,
    select: (index) => {
      marker.visible = index !== null;
      if (index !== null) marker.position.set(items[index].group.position.x, DECK_Y + 0.03, PIER_Z);
    },
    refresh: (coins) =>
      items.forEach((item) => {
        item.tag.material.opacity = coins >= item.spec.cost ? 1 : 0.45;
      }),
  };
}
