import * as THREE from "three";
import { forEach, indexOf, map, reduce, sumBy, uniq } from "lodash-es";
import { makeTextSprite } from "../engine";
import type { GamePalette } from "../engine";
import { cellAt, cropTiles } from "./rules";
import { cropName, cropTag, fill } from "./notation";
import { fromScreen } from "./frame";
import type { CropSpec, Labels, Spec } from "./types";

/**
 * Key of the plots: every plot wears a small numbered badge, and the legend
 * beside or under the terraces spells out what each number asks for
 * ("1  Jagung ∈ A∪B"). Sizes are set by the layout from the canvas pixels.
 */

/** Sprites shown side by side as one line of the panel. */
export type PanelRow = THREE.Sprite[];

const BADGE_GAP = 0.14;

/** Screen width of a row at its sprites' current size. */
export const rowWidth = (row: PanelRow) => sumBy(row, ({ scale }) => scale.x) + BADGE_GAP * row[0].scale.y * (row.length - 1);

/** Puts a row's top-left corner at a screen point (sprites at world height `y`). */
export const placeRow = (row: PanelRow, sx: number, sy: number, y: number) =>
  reduce(
    row,
    (x, { position, scale }) => {
      position.copy(fromScreen(x + scale.x / 2, sy - scale.y / 2, y));
      return x + scale.x + BADGE_GAP * scale.y;
    },
    sx
  );

/** Crop keys in the order the plots first appear on the map; a plot's badge is its key's position + 1. */
export const cropKeys = (spec: Spec) => uniq(map(cropTiles(spec), (tile) => cellAt(spec, tile)));

export const badgeNumber = (spec: Spec, key: string) => `${indexOf(cropKeys(spec), key) + 1}`;

export const makeBadge = (text: string, { dry }: CropSpec, { ink, paper, soga, sage }: GamePalette) =>
  makeTextSprite(text, {
    color: ink,
    background: paper,
    border: dry ? soga : sage,
    size: 0.5,
  });

export function createLegend(spec: Spec, labels: Labels, palette: GamePalette) {
  const { ink, paper, soga, sage } = palette;
  const group = new THREE.Group();
  const rows = map(cropKeys(spec), (key) => {
    const crop = spec.crops[key];
    const badge = makeBadge(badgeNumber(spec, key), crop, palette);
    const text = makeTextSprite(fill(labels.legendRow, { crop: cropName(crop.kind, labels), tag: cropTag(crop, spec, labels) }), {
      color: ink,
      background: paper,
      border: crop.dry ? soga : sage,
      size: 0.5,
    });
    forEach([badge, text], (sprite) => {
      sprite.material.depthTest = false;
      sprite.renderOrder = 6;
    });
    group.add(badge, text);
    return [badge, text];
  });
  return { group, rows };
}

export type Legend = ReturnType<typeof createLegend>;
