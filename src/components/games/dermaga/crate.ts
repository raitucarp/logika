import * as THREE from "three";
import { castArray, chunk, filter, flatMap, some } from "lodash-es";
import { makeBlock, makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { arrangeItems, gridColumns } from "./items";
import { isNumeral } from "./rules";
import { E, TALL } from "./tall";
import type { Crate } from "./types";

export const CRATE_H = 0.46;

/**
 * Portrait only: the numbers of a crate of numbers as rows of large numerals
 * floating over the lid (the tiles' own numerals are too small there), in the
 * same order and rows as the tiles.
 */
function makeRows(items: string[], palette: GamePalette) {
  const group = new THREE.Group();
  const rows = chunk(items, gridColumns(items.length));
  rows.forEach((row, j) => {
    const sprite = makeTextSprite(row.join(" "), { size: TALL.size.numeral, color: palette.ink, background: palette.paper, border: palette.gold });
    sprite.material.depthTest = false;
    sprite.renderOrder = 7;
    sprite.position.y = (0.55 + (rows.length - 1 - j) * (TALL.size.numeral + 0.02)) / E;
    group.add(sprite);
  });
  group.visible = false;
  return group;
}

/** Show the lid numerals that suit the layout. */
export function setCrateTall(crate: Crate, tall: boolean) {
  crate.numerals.forEach((n) => (n.visible = !tall));
  if (crate.rows) crate.rows.visible = tall;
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
  const numerals = filter(flatMap(lid.children, (item) => item.children), (o): o is THREE.Sprite => o instanceof THREE.Sprite);
  const rows = some(items, isNumeral) ? makeRows(items, palette) : null;
  group.add(box, bandA, bandB, lid, ...(rows ? [rows] : []));
  return { id, items, group, x: 0, busy: false, numerals, rows };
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
