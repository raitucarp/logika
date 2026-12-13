import * as THREE from "three";
import { flatMap } from "lodash-es";
import type { IsoStage, Tweener } from "../engine";
import { buildBoard } from "./board";
import { createCursor } from "./cursor";
import { screenBox } from "./frame";
import { BEAM, evenText, fromScreen, GROUND_TOP, MAT_Y, makeLayout, WIDE_TEXT } from "./layout";
import { buildLoom } from "./loom";
import { buildMat } from "./mat";
import { solvePortrait } from "./phone";
import type { Plan } from "./portrait";
import { buildRack } from "./rack";
import { textRatios } from "./ratios";
import { buildYard } from "./yard";
import type { Labels, Spec } from "./types";

/** Width ratio of an engine text sprite (64 px bold font, 28.8 px padding each side, 96 px tall). */
function measurer() {
  const ctx = document.createElement("canvas").getContext("2d");
  if (ctx) ctx.font = "700 64px 'Plus Jakarta Sans', system-ui, sans-serif";
  return (text: string) => Math.ceil((ctx ? ctx.measureText(text).width : 38.4 * text.length) + 57.6) / 96;
}

/** Ground points under the phone panels: the yard is laid around them. */
const groundSpots = (plan: Plan) =>
  flatMap([plan.board, plan.rackPlank], (r) => [-1, 1].map((s) => fromScreen(r.cx + (s * r.w) / 2, r.cy - r.h / 2, GROUND_TOP)));

/**
 * Builds the whole weaving yard of one level and returns the handles the
 * session drives. `phone` builds the portrait layout (see portrait.ts).
 */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, tween: Tweener, phone: boolean) {
  const { palette, root } = stage;
  const layout = makeLayout(spec.members.length);
  const { n } = layout;
  const plan = phone ? solvePortrait(n, textRatios(spec, labels, measurer())) : null;
  const text = plan ? evenText(plan.u) : WIDE_TEXT;
  const yard = buildYard(layout, palette, plan ? groundSpots(plan) : null);
  const loom = buildLoom(spec, layout, labels, palette, text, plan);
  root.add(yard.group, loom.group);
  const mat = buildMat(root, layout, palette, labels, tween, text);
  const board = buildBoard(root, spec, layout, labels, palette, text, plan);
  const rack = buildRack(root, spec, layout, labels, palette, tween, text, plan);
  const cursor = createCursor(root, spec, layout, palette, text);

  const corners = [
    new THREE.Vector3(BEAM - 0.3, MAT_Y, BEAM - 0.3),
    new THREE.Vector3(n - 0.4, -0.5, n - 0.4),
    new THREE.Vector3(BEAM - 0.3, -0.5, n),
    new THREE.Vector3(n, -0.5, BEAM - 0.3),
    layout.bell.clone().setY(1.8),
    layout.customer.clone().setY(1.3),
  ];
  const box = plan ? plan.box : screenBox([...corners, ...yard.points, ...board.extent, ...rack.extent], [...loom.sprites, ...rack.sprites]);
  return { layout, loom, mat, board, rack, cursor, box, phone };
}

export type Scene = ReturnType<typeof buildScene>;
