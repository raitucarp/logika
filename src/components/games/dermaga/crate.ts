import * as THREE from "three";
import { castArray, chunk, some } from "lodash-es";
import { makeBlock, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { arrangeItems, gridColumns } from "./items";
import { isNumeral } from "./rules";
import { SCREEN_RISE, PLAN } from "./plan";
import { sizeText } from "./text";
import type { Crate } from "./types";

export const CRATE_HEIGHT = 0.46;

/**
 * The numbers of a crate of numbers as rows of large numerals floating over
 * the lid, in the same order and rows as the tiles below them.
 */
function makeRows(items: string[], palette: GamePalette) {
  const { ink, paper, gold } = palette;
  const group = new THREE.Group();
  const rows = chunk(items, gridColumns(items.length));
  const addNumeralRow = (row: string[], index: number) => {
    const sprite = makeTextSprite(row.join(" "), {
      size: PLAN.size.numeral,
      color: ink,
      background: paper,
      border: gold,
    });
    sprite.material.depthTest = false;
    sprite.renderOrder = 7;
    sprite.position.y = (0.5 + (rows.length - 1 - index) * (PLAN.size.numeral + 0.02)) / SCREEN_RISE;
    group.add(sprite);
  };
  rows.forEach(addNumeralRow);
  return group;
}

/** Text factor of the layout (smaller numerals on large canvases). */
export function sizeCrateText(crate: Crate, textFactor: number) {
  const resizeNumeralRow = (row: THREE.Object3D) =>
    row instanceof THREE.Sprite && sizeText(row, PLAN.size.numeral * textFactor);
  crate.rows?.children.forEach(resizeNumeralRow);
}

/** Wooden crate (peti) with its elements standing on the lid in the written order. */
export function makeCrate(id: number, items: string[], palette: GamePalette): Crate {
  const group = pickable(new THREE.Group(), { role: "crate", id });
  const box = makeBlock(0.9, CRATE_HEIGHT, 0.9, { color: "#b9824b", halftone: 0.38 }, 0.05);
  const lowerBand = makeBlock(0.94, 0.07, 0.94, { color: "#6e4a2c", halftone: 0.3 }, 0.03);
  lowerBand.position.y = 0.08;
  const upperBand = makeBlock(0.94, 0.07, 0.94, { color: "#6e4a2c", halftone: 0.3 }, 0.03);
  upperBand.position.y = CRATE_HEIGHT - 0.14;
  const lid = arrangeItems(items, palette);
  lid.position.y = CRATE_HEIGHT + 0.03;
  const rows = some(items, isNumeral) ? makeRows(items, palette) : null;
  group.add(box, lowerBand, upperBand, lid, ...(rows ? [rows] : []));
  return { id, items, group, x: 0, isBusy: false, rows };
}

const disposeMaterial = (material: THREE.Material) => {
  if ("map" in material && material.map instanceof THREE.Texture) material.map.dispose();
  material.dispose();
};

const disposeNode = (child: THREE.Object3D) => {
  // Sprites share one geometry across the whole scene: keep it.
  if (child instanceof THREE.Mesh) child.geometry.dispose();
  if (child instanceof THREE.Mesh || child instanceof THREE.Sprite) castArray(child.material).forEach(disposeMaterial);
};

/** Free GPU resources of an object that leaves the scene before the level ends. */
export function disposeObject(node: THREE.Object3D) {
  node.removeFromParent();
  node.traverse(disposeNode);
}
