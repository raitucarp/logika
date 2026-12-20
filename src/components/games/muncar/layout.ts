import { clamp, flatMap, map, max, range, reduce } from "lodash-es";
import type { IsometricStage } from "../engine";
import { frameBox, isPhone, isTall, pixelsPerUnit } from "./frame";
import { makePlan, TEXT, type Dimensions, type Plan } from "./plan";
import { measure } from "./sprites";
import { fill, slipText } from "./text";
import type { Labels, Specification, Slip } from "./types";

const measureText = (text: string) => measure(text, TEXT);

/**
 * Picks the text scale for the canvas: the smallest in-world letters reach
 * 14.5 CSS px on wide canvases and 12.2 on phones (a glyph is about 2/3 of a
 * sprite's height), and never grow so large that labels of neighbouring
 * diagonals collide. Call `fit()` every frame; it acts only on resize.
 */

const widest = (texts: string[]) => max(map(texts, measureText)) ?? 0;

function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const { choicePair, choiceFlip, choiceBare, inkedText, farSign, plaqueUndo, plaqueCheck, plaqueChecking, shedSign } =
    labels;
  const { columns, rows, far } = specification;
  const big = slipText(labels, [columns + 8, rows + 8]);
  const shed = specification.shed ?? [];
  const createChoice = (shedNumber: number) => {
    const fillTemplate = (template: string) => fill(template, { n: shedNumber });
    return map([choicePair, choiceFlip, choiceBare], fillTemplate);
  };
  const choices = flatMap(shed, createChoice);
  const measureSlip = (slip: Slip) => measure(`${fill(farSign, { s: slipText(labels, slip) })} ✓`, TEXT);
  return {
    crate: widest([fill(inkedText, { s: big })]),
    far: map(far ?? [], measureSlip),
    plaque: widest([plaqueUndo, plaqueCheck, plaqueChecking, ...choices]),
    shed: shed.length ? widest([shedSign]) : 0,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(
  specification: Specification,
  dimensions: Dimensions,
  width: number,
  height: number,
  pixels: number
): Plan {
  const isCurrentlyTall = isTall(width, height);
  const growPlanText = ({ box }: Plan) =>
    makePlan(
      specification,
      dimensions,
      clamp((1.5 * pixels) / (TEXT * pixelsPerUnit(box, width, height)), 0.9, 2.4),
      isCurrentlyTall
    );
  return reduce(range(6), growPlanText, makePlan(specification, dimensions, 1, isCurrentlyTall));
}

type PlaceFunction = (plan: Plan) => void;

export function createLayout(
  stage: IsometricStage,
  specification: Specification,
  labels: Labels,
  place: PlaceFunction
) {
  const seen = { width: 0, height: 0 };
  const dimensions = dimensionsOf(specification, labels);
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    if (width <= 0 || height <= 0 || (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1)) return;
    Object.assign(seen, { width, height });
    const plan = settle(specification, dimensions, width, height, isPhone(width, height) ? 12.2 : 14.5);
    place(plan);
    frameBox(stage, plan.box, width, height);
  };
  return { fit };
}
