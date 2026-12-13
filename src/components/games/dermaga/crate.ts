import * as THREE from "three";
import { castArray, chunk, some } from "lodash-es";
import { makeBlock, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { arrangeItems, gridColumns } from "./items";
import { isNumeral } from "./rules";
import { E, PLAN } from "./plan";
import { sizeText } from "./text";
import type { Crate } from "./types";

export const CRATE_H = 0.46;

/**
 * The numbers of a crate of numbers as rows of large numerals floating over
 * the lid, in the same order and rows as the tiles below them.
 */
function makeRows(items: string[], palette: GamePalette) {
  const group = new THREE.Group();
  const rows = chunk(items, gridColumns(items.length));
  rows.forEach((row, j) => {
    const sprite = makeTextSprite(row.join(" "), { size: PLAN.size.numeral, color: palette.ink, background: palette.paper, border: palette.gold });
    sprite.material.depthTest = false;
    sprite.renderOrder = 7;
    sprite.position.y = (0.55 + (rows.length - 1 - j) * (PLAN.size.numeral + 0.02)) / E;
    group.add(sprite);
  });
  return group;
}

/** Text factor of the layout (smaller numerals on large canvases). */
export function sizeCrateText(crate: Crate, f: number) {
  crate.rows?.children.forEach((row) => sizeText(row as THREE.Sprite, PLAN.size.numeral * f));
}

/** Wooden crate (peti) with its elements standing on the lid in the written order. */
export function makeCrate(id: number, items: string[], palette: GamePalette): Crate {
  const group = pickable(new THREE.Group(), { role: "crate", id });
  const box = makeBlock(0.9, CRATE_H, 0.9, { color: "#b9824b", halftone: 0.38 }, 0.05);
  const bandA = makeBlock(0.94, 0.07, 0.94, { color: "#6e4a2c", halftone: 0.3 }, 0.03);
  bandA.position.y = 0.08;
  const bandB = makeBlock(0.94, 0.07, 0.94, { color: "#6e4a2c", halftone: 0.3 }, 0.03);
  bandB.position.y = CRATE_H - 0.14;
  const lid = arrangeItems(items, palette);
  lid.position.y = CRATE_H + 0.03;
  const rows = some(items, isNumeral) ? makeRows(items, palette) : null;
  group.add(box, bandA, bandB, lid, ...(rows ? [rows] : []));
  return { id, items, group, x: 0, busy: false, rows };
}

/** Free GPU resources of an object that leaves the scene before the level ends. */
export function disposeObject(obj: THREE.Object3D) {
  obj.removeFromParent();
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    // Sprites share one geometry across the whole scene: keep it.
    if (!(child instanceof THREE.Sprite)) mesh.geometry?.dispose();
    castArray(mesh.material ?? []).forEach((material) => {
      (material as THREE.MeshBasicMaterial).map?.dispose();
      material.dispose();
    });
  });
}
