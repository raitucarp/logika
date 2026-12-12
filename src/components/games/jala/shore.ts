import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { buildBoard } from "./board";
import { buildDock, rowWidths } from "./dock";
import { columnLayout } from "./column";
import { LAND_TOP } from "./bay";
import type { Layout } from "./layout";
import type { Labels, Spec } from "./types";

/** Assembles the shore column: board lines, then tool and hold rows, on a pole above one land patch. */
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
  forEach([...boardSprites, ...dock.sprites], (s) => group.add(s));

  const lowest = column.at(widths.length - 1).y - 0.3;
  const pole = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, lowest - LAND_TOP, 8), makeRisoMaterial({ color: "#7a5236" })));
  pole.position.copy(column.anchor).setY(LAND_TOP + (lowest - LAND_TOP) / 2);
  dock.crates.position.copy(column.anchor).add(new THREE.Vector3(0.75, 0, 0.75));
  group.add(pole, dock.crates);

  return { group, board, dock, anchor: column.anchor, sprites: [...boardSprites, ...dock.sprites] };
}
