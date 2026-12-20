import { flatMap, map, max, maxBy, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { SLOT_KEYS } from "./law-keys";
import { makePlan, type Plan } from "./plan";
import { MIN_SIZE, SIZE, type Dimensions } from "./plan-sizes";
import { testSlots } from "./rules";
import { measure } from "./sprites";
import { boatOf, cargoTexts, lawSign, memberText, plaquesOf, resultLines, slotSign } from "./text";
import type { Labels, Specification, Step, BoatSpecification } from "./types";

interface MeasurePlaqueTextInput {
  text: string;
}

/**
 * Picks the arrangement for the canvas (two columns, or one column with the
 * crates in two rows, whichever shows the beach larger) and grows the text
 * scale until the smallest in-world text is at least 14 CSS px (12 on phones). Call `fit()` every frame; it only acts when
 * the canvas size changes.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

const tuples = (xValues: string[], tupleLength: number): string[][] => {
  const extendTuple = (tuple: string[]) => {
    const appendMember = (x: string) => [...tuple, x];
    return map(xValues, appendMember);
  };
  return tupleLength === 0 ? [[]] : flatMap(tuples(xValues, tupleLength - 1), extendTuple);
};

/** Every result line a check can show (each case of its cargo), for the slate's width. */
function lineTexts(labels: Labels, specification: Specification, step: Step) {
  const boat = boatOf(specification, step);
  const createLineText = (slots: string[]) => {
    const outcome = slots.length ? testSlots(boat, step, slots) : null;
    return outcome ? resultLines(labels, boat, step.law, outcome, step) : [];
  };
  return flatMap(tuples(boat.cargo, SLOT_KEYS[step.law].length), createLineText);
}

const measurePlaqueText = ({ text }: MeasurePlaqueTextInput) => measure(text, SIZE.text);

function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const { steps, boats } = specification;
  const createSlotText = (step: Step) => {
    const listSlotSigns = (key: string) => {
      const createSlotSign = (member: string) => slotSign(labels, key, memberText(boatOf(specification, step), member));
      return [slotSign(labels, key, null), ...map(boatOf(specification, step).cargo, createSlotSign)];
    };
    return flatMap(SLOT_KEYS[step.law], listSlotSigns);
  };
  const slotTexts = flatMap(steps, createSlotText);
  const listCargoTexts = (boat: BoatSpecification) => cargoTexts(labels, boat);
  const readBoatLength = (boat: BoatSpecification) => cargoTexts(labels, boat).length;
  const writeLawSign = (step: Step) => lawSign(labels, specification, step);
  const listStepLines = (step: Step) => lineTexts(labels, specification, step);
  const createPlaque = (step: Step) => map(plaquesOf(labels, step), measurePlaqueText);
  return {
    cargo: widest(flatMap(boats, listCargoTexts), SIZE.text),
    cells: max(map(boats, readBoatLength)) ?? 1,
    boat: widest(map(boats, "name"), SIZE.sign),
    law: widest(map(steps, writeLawSign), SIZE.sign),
    slot: widest(slotTexts, SIZE.text),
    line: widest(flatMap(steps, listStepLines), SIZE.text),
    plaques: map(steps, createPlaque),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dimensions: Dimensions, isTall: boolean, width: number, height: number, pixels: number) {
  const step = (textScale: number, left: number): { plan: Plan; ppu: number } => {
    const plan = makePlan(dimensions, { textScale, isTall });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale ? { plan, ppu } : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 10);
}

interface MemoState {
  dimensions: Dimensions | null;
}

type PlaceFunction = (plan: Plan) => void;

export function createLayout(
  stage: IsometricStage,
  specification: Specification,
  labels: Labels,
  place: PlaceFunction
) {
  const seen = { width: 0, height: 0 };
  const memo: MemoState = { dimensions: null };
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    if (width <= 0 || height <= 0 || (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1)) return;
    Object.assign(seen, { width, height });
    memo.dimensions = memo.dimensions ?? dimensionsOf(specification, labels);
    const pixels = isTall(width, height) && width < 500 ? 12 : 14;
    const { dimensions } = memo;
    const settleLayout = (isTall: boolean) => settle(dimensions, isTall, width, height, pixels);
    const plan = (maxBy(map([false, true], settleLayout), "ppu") ?? settle(dimensions, true, width, height, pixels))
      .plan;
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
  };
  return { fit };
}
