import { flatMap } from "lodash-es";
import type { IsoStage, Tweener } from "../engine";
import { buildBoard } from "./board";
import { createCursor } from "./cursor";
import { solve, type Form } from "./forms";
import { evenText, fromScreen, GROUND_TOP, makeLayout } from "./layout";
import { buildLoom } from "./loom";
import { buildMat } from "./mat";
import type { Plan } from "./panels";
import { buildRack } from "./rack";
import { textRatios } from "./ratios";
import { buildYard } from "./yard";
import type { Labels, Spec } from "./types";

/** Width ratio of an engine text sprite (64 px bold font, 28.8 px padding each side, 96 px tall). */
function measurer() {
  const context = document.createElement("canvas").getContext("2d");
  if (context) context.font = "700 64px 'Plus Jakarta Sans', system-ui, sans-serif";
  return (text: string) => Math.ceil((context ? context.measureText(text).width : 38.4 * text.length) + 57.6) / 96;
}

/** Ground points under the board and rack planks: the yard is laid around them. */
const groundSpots = (plan: Plan) =>
  flatMap([plan.board, plan.rackPlank], (rect) => [-1, 1].map((s) => fromScreen(rect.cx + (s * rect.w) / 2, rect.cy - rect.h / 2, GROUND_TOP)));

/**
 * Builds the whole weaving yard of one level for a screen shape (`form`) and
 * returns the handles the session drives.
 */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, tween: Tweener, form: Form) {
  const { palette, root } = stage;
  const layout = makeLayout(spec.members.length);
  const plan = solve(form, layout.n, textRatios(spec, labels, measurer()));
  const text = evenText(plan.u);
  const loom = buildLoom(spec, layout, labels, palette, text, plan);
  root.add(buildYard(layout.n, palette, groundSpots(plan)), loom.group);
  const mat = buildMat(root, layout, palette, labels, tween, text);
  const board = buildBoard(root, labels, palette, text, plan);
  const rack = buildRack(root, spec, labels, palette, tween, text, plan);
  const cursor = createCursor(root, spec, layout, palette, text);
  return { layout, loom, mat, board, rack, cursor, box: plan.box, form };
}

export type Scene = ReturnType<typeof buildScene>;
