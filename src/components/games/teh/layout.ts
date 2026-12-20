import { map, max, range, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dimensions, type Plan } from "./plan";
import { measure } from "./sprites";
import { nextText, number, orderText } from "./text";
import type { Labels, Specification, Order } from "./types";

/**
 * Picks the arrangement for the canvas (board beside or below the garden)
 * and grows the text scale until the smallest in-world text is at least
 * 14 CSS px (12 on phones). Call `fit()` every frame; it only acts when the
 * canvas size changes.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const { axisLeaves, axisWater, ravineSign, boardTitle, boardDone } = labels;
  const { orders } = specification;
  const numbers = map(
    [
      ...range(specification.window.leaves[0], specification.window.leaves[1] + 1),
      ...range(specification.window.water[0], specification.window.water[1] + 1),
    ],
    number
  );
  const writeOrderText = (order: Order) => orderText(labels, order);
  const writeNextText = (index: number) => nextText(labels, orders, index);
  return {
    axisNumber: widest(numbers, SIZE.axis),
    leaves: widest([axisLeaves], SIZE.sign),
    water: widest([axisWater], SIZE.sign),
    ravine: widest([ravineSign], SIZE.sign),
    title: widest([boardTitle], SIZE.title),
    order: widest([...map(orders, writeOrderText), boardDone], SIZE.order),
    next: widest(map(range(0, orders.length + 1), writeNextText), SIZE.next),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(
  specification: Specification,
  dimensions: Dimensions,
  isTall: boolean,
  width: number,
  height: number,
  pixels: number
): Plan {
  const step = (textScale: number, left: number): Plan => {
    const plan = makePlan(specification, dimensions, textScale, isTall);
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale ? plan : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 8);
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
    const isCurrentlyTall = isTall(width, height);
    const plan = settle(
      specification,
      dimensions,
      isCurrentlyTall,
      width,
      height,
      isCurrentlyTall && width < 500 ? 12 : 14
    );
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
  };
  return { fit };
}
