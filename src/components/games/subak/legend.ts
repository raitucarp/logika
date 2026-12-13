import * as THREE from "three";
import { forEach, indexOf, map, uniq } from "lodash-es";
import { makeTextSprite } from "../engine";
import type { GamePalette } from "../engine";
import { cellAt, cropTiles } from "./rules";
import { cropName, cropTag, fill } from "./notation";
import { fromScreen } from "./frame";
import type { CropSpec, Labels, Spec } from "./types";

/**
 * Portrait key of the plots: on a narrow phone every plot wears a small
 * numbered badge, and the legend under the terraces spells out what each
 * number asks for ("1  Jagung ∈ A∪B").
 */

/** Text height (world units) of everything the portrait layout shows. */
export const PORTRAIT_TEXT = 0.57;
const BADGE_GAP = 0.08;

/** Something the portrait panel can lay out: its size on screen and how to put its top-left corner somewhere. */
export interface PanelItem {
  w: number;
  h: number;
  place: (sx: number, sy: number, y: number) => void;
}

/** Crop keys in the order the plots first appear on the map; a plot's badge is its key's position + 1. */
export const cropKeys = (spec: Spec) => uniq(map(cropTiles(spec), (t) => cellAt(spec, t)));

export const badgeNumber = (spec: Spec, key: string) => `${indexOf(cropKeys(spec), key) + 1}`;

export const makeBadge = (text: string, crop: CropSpec, palette: GamePalette) =>
  makeTextSprite(text, {
    color: palette.ink,
    background: palette.paper,
    border: crop.dry ? palette.soga : palette.sage,
    size: PORTRAIT_TEXT,
  });

/** A row of sprites laid out left to right as one panel item. */
export const spriteItem = (sprites: THREE.Sprite[], gap = BADGE_GAP): PanelItem => ({
  w: sprites.reduce((w, s) => w + s.scale.x, 0) + gap * (sprites.length - 1),
  h: Math.max(...map(sprites, (s) => s.scale.y)),
  place: (sx, sy, y) =>
    sprites.reduce((x, s) => {
      s.position.copy(fromScreen(x + s.scale.x / 2, sy - s.scale.y / 2, y));
      return x + s.scale.x + gap;
    }, sx),
});

export function createLegend(spec: Spec, labels: Labels, palette: GamePalette) {
  const group = new THREE.Group();
  group.visible = false;
  const rows = map(cropKeys(spec), (key) => {
    const crop = spec.crops[key];
    const badge = makeBadge(badgeNumber(spec, key), crop, palette);
    const text = makeTextSprite(fill(labels.legendRow, { crop: cropName(crop.kind, labels), tag: cropTag(crop, spec, labels) }), {
      color: palette.ink,
      background: palette.paper,
      border: crop.dry ? palette.soga : palette.sage,
      size: PORTRAIT_TEXT,
    });
    forEach([badge, text], (s) => {
      s.material.depthTest = false;
      s.renderOrder = 6;
    });
    group.add(badge, text);
    return spriteItem([badge, text]);
  });
  return { group, items: rows };
}

export type Legend = ReturnType<typeof createLegend>;
