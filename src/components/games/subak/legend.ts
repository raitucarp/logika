import * as THREE from "three";
import { forEach, indexOf, map, reduce, sumBy, uniq } from "lodash-es";
import { makeTextSprite } from "../engine";
import type { GamePalette } from "../engine";
import { cropTiles } from "./rules";
import { cellAt } from "./board-tiles";
import { cropName, cropTag, fill } from "./notation";
import { fromScreen } from "./frame";
import type { CropSpecification, Labels, Specification } from "./types";
import type { Tile } from "./board-tiles";

/**
 * Key of the plots: every plot wears a small numbered badge, and the legend
 * beside or under the terraces spells out what each number asks for
 * ("1  Jagung ∈ A∪B"). Sizes are set by the layout from the canvas pixels.
 */

/** Sprites shown side by side as one line of the panel. */
export type PanelRow = THREE.Sprite[];

const BADGE_GAP = 0.14;

const readX = ({ scale }: THREE.Sprite) => scale.x;

/** Screen width of a row at its sprites' current size. */
export const rowWidth = (row: PanelRow) => sumBy(row, readX) + BADGE_GAP * row[0].scale.y * (row.length - 1);

/** Puts a row's top-left corner at a screen point (sprites at world height `y`). */
export const placeRow = (row: PanelRow, screenX: number, screenY: number, y: number) => {
  const placeNextSprite = (x: number, { position, scale }: THREE.Sprite) => {
    position.copy(fromScreen(x + scale.x / 2, screenY - scale.y / 2, y));
    return x + scale.x + BADGE_GAP * scale.y;
  };
  return reduce(row, placeNextSprite, screenX);
};

/** Crop keys in the order the plots first appear on the map; a plot's badge is its key's position + 1. */
export const cropKeys = (specification: Specification) => {
  const createCropKey = (tile: Tile) => cellAt(specification, tile);
  return uniq(map(cropTiles(specification), createCropKey));
};

export const badgeNumber = (specification: Specification, key: string) =>
  `${indexOf(cropKeys(specification), key) + 1}`;

export const makeBadge = (text: string, { dry }: CropSpecification, { ink, paper, soga, sage }: GamePalette) =>
  makeTextSprite(text, {
    color: ink,
    background: paper,
    border: dry ? soga : sage,
    size: 0.5,
  });

const drawOnTop = (sprite: THREE.Sprite) => {
  sprite.material.depthTest = false;
  sprite.renderOrder = 6;
};

export function createLegend(specification: Specification, labels: Labels, palette: GamePalette) {
  const { ink, paper, soga, sage } = palette;
  const group = new THREE.Group();
  const createRow = (key: string) => {
    const crop = specification.crops[key];
    const badge = makeBadge(badgeNumber(specification, key), crop, palette);
    const text = makeTextSprite(
      fill(labels.legendRow, { crop: cropName(crop.kind, labels), tag: cropTag(crop, specification, labels) }),
      {
        color: ink,
        background: paper,
        border: crop.dry ? soga : sage,
        size: 0.5,
      }
    );
    forEach([badge, text], drawOnTop);
    group.add(badge, text);
    return [badge, text];
  };
  const rows = map(cropKeys(specification), createRow);
  return { group, rows };
}

export type Legend = ReturnType<typeof createLegend>;
