import * as THREE from "three";
import type { IsoStage, Tweener } from "../engine";
import { buildBoard } from "./board";
import { createCursor } from "./cursor";
import { screenBox } from "./frame";
import { BEAM, MAT_Y, makeLayout } from "./layout";
import { buildLoom } from "./loom";
import { buildMat } from "./mat";
import { buildRack } from "./rack";
import { buildYard } from "./yard";
import type { Labels, Spec } from "./types";

/** In-world text grows on portrait phones, where the diorama is fitted to the narrow width. */
const textScale = (stage: IsoStage) => {
  const rect = stage.canvas.getBoundingClientRect();
  const aspect = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 16 / 9;
  return aspect < 1.1 ? 1.3 : 1;
};

/** Builds the whole weaving yard of one level and returns the handles the session drives. */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, tween: Tweener) {
  const { palette, root } = stage;
  const k = textScale(stage);
  const layout = makeLayout(spec.members.length);
  const { n } = layout;
  const yard = buildYard(layout, palette);
  const loom = buildLoom(spec, layout, labels, palette, k);
  root.add(yard.group, loom.group);
  const mat = buildMat(root, layout, palette, labels, tween, k);
  const board = buildBoard(root, spec, layout, labels, palette, k);
  const rack = buildRack(root, spec, layout, labels, palette, tween, k);
  const cursor = createCursor(root, spec, layout, palette, k);

  const corners = [
    new THREE.Vector3(BEAM - 0.3, MAT_Y, BEAM - 0.3),
    new THREE.Vector3(n - 0.4, -0.5, n - 0.4),
    new THREE.Vector3(BEAM - 0.3, -0.5, n),
    new THREE.Vector3(n, -0.5, BEAM - 0.3),
    layout.bell.clone().setY(1.8),
    layout.customer.clone().setY(1.3),
  ];
  const box = screenBox([...corners, ...yard.points, ...board.extent, ...rack.extent], [...loom.sprites, ...rack.sprites]);
  return { layout, loom, mat, board, rack, cursor, box };
}

export type Scene = ReturnType<typeof buildScene>;
