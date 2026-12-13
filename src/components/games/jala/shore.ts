import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { buildBoard } from "./board";
import { buildDock, rowWidths } from "./dock";
import { columnLayout } from "./column";
import { LAND_TOP } from "./bay";
import { fromScreen, type Layout } from "./layout";
import type { Spot } from "./plan";
import type { Labels, Spec } from "./types";

/** Height of the portrait board sprites: high enough to stay in front of the whole bay. */
const FLOAT_Y = 2;

/**
 * Assembles the shore column: board lines, then tool and hold rows, on a pole
 * above one land patch. On portrait phones the same signs leave the pole and
 * are placed at screen spots chosen by `plan.ts`.
 */
export function buildShore(spec: Spec, layout: Layout, labels: Labels, palette: GamePalette, nameSign: THREE.Sprite) {
  const group = new THREE.Group();
  const board = buildBoard(spec, labels, palette);
  const dock = buildDock(spec, labels, palette);
  const boardSprites = board.sprites;
  const widths = [...map(boardSprites, (s) => s.scale.x), ...rowWidths(dock.rows)];
  const column = columnLayout(layout, nameSign, widths);

  forEach(boardSprites, (s, i) => s.position.copy(column.at(i)));
  forEach(dock.rows, (row, r) =>
    forEach(row.sprites, (s, k) => s.position.copy(column.at(boardSprites.length + r, row.offsets[k])))
  );
  const sprites = [...boardSprites, ...dock.sprites];
  forEach(sprites, (s) => group.add(s));
  const homes = map(sprites, (s) => s.position.clone());

  const lowest = column.at(widths.length - 1).y - 0.3;
  const pole = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, lowest - LAND_TOP, 8), makeRisoMaterial({ color: "#7a5236" })));
  pole.position.copy(column.anchor).setY(LAND_TOP + (lowest - LAND_TOP) / 2);
  dock.crates.position.copy(column.anchor).add(new THREE.Vector3(0.75, 0, 0.75));
  group.add(pole, dock.crates);

  /** Back on the pole (wide canvases), or at portrait screen spots without the pole and the crate pile. */
  const place = (spots: Spot[] | null) => {
    pole.visible = !spots;
    dock.crates.visible = !spots;
    if (!spots) forEach(sprites, (s, i) => s.position.copy(homes[i]));
    else forEach(spots, (p) => p.sprite.position.copy(fromScreen(p.sx, p.sy, FLOAT_Y)));
  };

  const parts = { title: board.title, lines: map(board.lines, "sprite"), tools: map(dock.rows, "sprites") };
  return { group, board, dock, anchor: column.anchor, sprites, parts, place };
}
