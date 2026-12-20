import * as THREE from "three";
import { map, max } from "lodash-es";
import { makeBlock, makeMarker, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine/types";
import type { BeadKit } from "./beads";
import { fromScreen, LIFT, screenBox } from "./frame";
import { type ScreenBox } from "./frame-boxes";
import { markText, type Look, restyle } from "./look";
import { makeTowerModel } from "./pieces-towers";
import { fill } from "./rules";
import { createSize, makePierPosts, measureScreenWidth } from "./shop-helpers";
import type { Labels, TowerSpecification } from "./types";
import type {
  CopyPositionInput,
  PlaceCardOnDeckInput,
  ResetCardLayoutInput,
  SetMaterialOpacityInput,
  Shop,
} from "./shop-types";
import {
  BEVEL_GROWTH,
  CARD_COLUMNS,
  CARD_Y,
  DECK_HEIGHT,
  DECK_SCREEN,
  DECK_Y,
  DEPTH_SHOWN,
  GAP,
  PIER_TAG,
  PIER_Z,
  STEP,
  TOUCH_TAG,
} from "./shop-sizes";

export function buildShop(
  root: THREE.Object3D,
  towers: TowerSpecification[],
  palette: GamePalette,
  kit: BeadKit,
  labels: Labels
): Shop {
  const { clay, ink, inkSoft, paper, gold } = palette;
  const width = towers.length * STEP + 0.4;
  const pier = makeBlock(width, 0.18, 1.3, { color: clay, halftone: 0.45, ink }, 0.1);
  pier.position.set(0.6 + ((towers.length - 1) * STEP) / 2, DECK_Y - 0.18, PIER_Z);
  const posts = makePierPosts(towers, inkSoft);
  root.add(pier, ...posts);

  const tagOf = (text: string, y: number, size: number) => {
    const tag = makeTextSprite(text, { background: paper, border: ink, size });
    tag.position.y = y;
    return markText(tag);
  };
  const createCard = (specification: TowerSpecification, index: number) => {
    const model = makeTowerModel(specification, palette, kit, false);
    model.group.scale.setScalar(0.72);
    const group = pickable(new THREE.Group(), { shop: index });
    const y = model.muzzle * 0.72 + 0.42;
    const tag = tagOf(
      fill(labels.shopTag, { key: index + 1, glyph: specification.glyph, cost: specification.cost }),
      y,
      PIER_TAG
    );
    const touch = tagOf(
      fill(labels.shopTagTouch, { glyph: specification.glyph, cost: specification.cost }),
      y,
      TOUCH_TAG
    );
    touch.material.depthTest = false;
    const deck = makeBlock(1, DECK_HEIGHT, 1, { color: clay, halftone: 0.45, ink }, 0.08);
    deck.castShadow = false;
    deck.rotation.y = Math.PI / 4;
    deck.position.y = -DECK_HEIGHT;
    group.add(model.group, tag, touch, deck);
    root.add(group);
    return {
      item: { group, tag, specification },
      touch,
      deck,
      home: new THREE.Vector3(0.6 + index * STEP, DECK_Y, PIER_Z),
    };
  };
  const cards = map(towers, createCard);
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

  const layout = (look: Look, { screenX0, screenX1, screenY0 }: ScreenBox): ScreenBox => {
    const setMeshVisible = (mesh: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial>) =>
      (mesh.visible = !look.isPortrait);
    [pier, ...posts].forEach(setMeshVisible);
    const resetCardLayout = ({ item, touch, deck }: ResetCardLayoutInput) => {
      Object.assign(item.tag, { visible: !look.isPortrait });
      Object.assign(touch, { visible: look.isPortrait });
      deck.visible = false;
      item.group.position.set(0, 0, 0);
      restyle(item.group, look.text);
    };
    cards.forEach(resetCardLayout);
    if (!look.isPortrait) {
      const copyPosition = ({ item, home }: CopyPositionInput) => item.group.position.copy(home);
      cards.forEach(copyPosition);
      select(chosen.index);
      return screenBox([pier, ...map(items, "group")]);
    }
    const sizes = map(cards, createSize);
    const cellWidth = (max(map(sizes, measureScreenWidth)) ?? 1) + GAP;
    const up = max(map(sizes, "screenY1")) ?? 1;
    const down = DECK_SCREEN / 2 + DECK_HEIGHT * LIFT;
    const columns = Math.min(CARD_COLUMNS, cards.length);
    const midX = (screenX0 + screenX1) / 2;
    const placeCardOnDeck = ({ item, deck }: PlaceCardOnDeckInput, index: number) => {
      const row = Math.floor(index / columns);
      const inRow = Math.min(columns, cards.length - row * columns);
      const screenX = midX + ((index % columns) - (inRow - 1) / 2) * cellWidth;
      const screenY = screenY0 - GAP - up - row * (up + down + GAP);
      item.group.position.copy(fromScreen(screenX, screenY, CARD_Y));
      deck.scale.set((cellWidth - GAP) / BEVEL_GROWTH, 1, DECK_SCREEN / DEPTH_SHOWN / BEVEL_GROWTH);
      deck.visible = true;
    };
    cards.forEach(placeCardOnDeck);
    select(chosen.index);
    return screenBox(map(items, "group"));
  };

  return {
    items,
    select,
    refresh: (coins) => {
      const setMaterialOpacity = ({ item, touch }: SetMaterialOpacityInput) => {
        item.tag.material.opacity = touch.material.opacity = coins >= item.specification.cost ? 1 : 0.45;
      };
      return cards.forEach(setMaterialOpacity);
    },
    layout,
  };
}
