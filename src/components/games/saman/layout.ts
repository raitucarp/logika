import { flatMap, map, max, maxBy, range, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, type Plan } from "./plan";
import { MIN_SIZE, SIZE, type Dimensions, type PlanChoice } from "./plan-sizes";
import type { RoundInformation } from "./round";
import { measure } from "./sprites";
import { boardText } from "./text";
import type { Labels } from "./types";

type BoardText = ReturnType<typeof boardText>;

/**
 * Picks the arrangement for the canvas and the round: wide canvases try the
 * board beside the rows and below them, tall ones stack it below and stagger
 * crowded labels. The text scale grows until the smallest in-world text
 * reaches 14 CSS px (12 on phones); the arrangement whose pieces come out
 * largest wins. Call `fit(round)` every frame; it only acts when the canvas
 * or the round's rows and texts change.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

const listBoardTexts = ({ sub, count }: BoardText) => [sub, count];

function dimensionsOf(labels: Labels, round: RoundInformation): Dimensions {
  const { specification, label } = round;
  const { tepukSign, tolakSign } = labels;
  const emptyFormation = { dancers: specification.dancers, rugs: specification.rugs, assign: {} };
  const createText = (index: number) => boardText(round, labels, emptyFormation, index);
  const texts = map(specification.kind === "balik" ? range(specification.rugs.length + 1) : [0], createText);
  return {
    name: widest(map(specification.dancers, label), SIZE.name),
    rug: widest(map(specification.rugs, label), SIZE.material),
    board: Math.max(widest(map(texts, "title"), SIZE.title), widest(flatMap(texts, listBoardTexts), SIZE.line)),
    button: widest([tepukSign, tolakSign], SIZE.button),
    dancers: specification.dancers.length,
    rugs: specification.rugs.length,
    endless: !!specification.endless,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(
  dimensions: Dimensions,
  choice: PlanChoice,
  width: number,
  height: number,
  pixels: number
): { plan: Plan; ppu: number } {
  const step = (textScale: number, left: number): { plan: Plan; ppu: number } => {
    const plan = makePlan(dimensions, { ...choice, textScale });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale * 1.01 ? { plan, ppu } : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 6);
}

const keyOf = (dimensions: Dimensions) => JSON.stringify(dimensions);

type PlaceFunction = (plan: Plan) => void;

export function createLayout(
  stage: IsometricStage,
  labels: Labels,
  information: RoundInformation[],
  place: PlaceFunction
) {
  const seen = { width: 0, height: 0, key: "" };
  const createDimension = (round: RoundInformation) => dimensionsOf(labels, round);
  const dimensions = map(information, createDimension);
  const fit = (round: number) => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    const dimension = dimensions[round] ?? dimensions[0];
    const key = keyOf(dimension);
    if (
      width <= 0 ||
      height <= 0 ||
      (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1 && key === seen.key)
    )
      return;
    Object.assign(seen, { width, height, key });
    const isCurrentlyTall = isTall(width, height);
    const pixels = isCurrentlyTall && width < 500 ? 12 : 14;
    const choices: PlanChoice[] = isCurrentlyTall
      ? [{ textScale: 1, isStagger: true, isBelow: true }]
      : [
          { textScale: 1, isStagger: false, isBelow: false },
          { textScale: 1, isStagger: false, isBelow: true },
        ];
    const settlePlan = (planChoice: PlanChoice) => settle(dimension, planChoice, width, height, pixels);
    const best = maxBy(map(choices, settlePlan), "ppu") ?? settle(dimension, choices[0], width, height, pixels);
    place(best.plan);
    applyView(stage, viewFor(best.plan.box, width, height), width, height);
  };
  return { fit };
}
