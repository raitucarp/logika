import { flatMap } from "lodash-es";
import type { IsometricStage, Tweener } from "../engine";
import { buildBoard } from "./board";
import { createCursor } from "./cursor";
import { solve, type Form } from "./forms";
import { evenText, fromScreen, GROUND_TOP, makeLayout } from "./layout";
import { buildLoom } from "./loom";
import { buildMaterial } from "./rug";
import type { Plan } from "./panels";
import { buildRack } from "./rack";
import { textRatios } from "./ratios";
import { buildYard } from "./yard";
import type { Labels, Specification } from "./types";
import type { Rectangle } from "./shapes-types";

/** Width ratio of an engine text sprite (64 px bold font, 28.8 px padding each side, 96 px tall). */
function measurer() {
  const context = document.createElement("canvas").getContext("2d");
  if (context) context.font = "700 64px 'Plus Jakarta Sans', system-ui, sans-serif";
  return (text: string) => Math.ceil((context ? context.measureText(text).width : 38.4 * text.length) + 57.6) / 96;
}

const createGroundSpot = (rectangle: Rectangle) => {
  const toGroundCorner = (side: number) =>
    fromScreen(rectangle.centerX + (side * rectangle.width) / 2, rectangle.centerY - rectangle.height / 2, GROUND_TOP);
  return [-1, 1].map(toGroundCorner);
};

/** Ground points under the board and rack planks: the yard is laid around them. */
const groundSpots = (plan: Plan) => flatMap([plan.board, plan.rackPlank], createGroundSpot);

/**
 * Builds the whole weaving yard of one level for a screen shape (`form`) and
 * returns the handles the session drives.
 */
export function buildScene(
  stage: IsometricStage,
  specification: Specification,
  labels: Labels,
  tween: Tweener,
  form: Form
) {
  const { palette, root } = stage;
  const layout = makeLayout(specification.members.length);
  const plan = solve(form, layout.memberCount, textRatios(specification, labels, measurer()));
  const text = evenText(plan.textSize);
  const loom = buildLoom(specification, layout, labels, palette, text, plan);
  root.add(buildYard(layout.memberCount, palette, groundSpots(plan)), loom.group);
  const material = buildMaterial(root, layout, palette, labels, tween, text);
  const board = buildBoard(root, labels, palette, text, plan);
  const rack = buildRack(root, specification, labels, palette, tween, text, plan);
  const cursor = createCursor(root, specification, layout, palette, text);
  return { layout, loom, material, board, rack, cursor, box: plan.box, form };
}

export type Scene = ReturnType<typeof buildScene>;
