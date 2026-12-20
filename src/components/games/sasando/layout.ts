import { filter, flatMap, map, max, maxBy, minBy, some, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { pictureOf } from "./picture";
import { makePlan, MIN_SIZE, SIZE, type Dimensions, type Plan } from "./plan";
import { samplesOf } from "./samples";
import { measure } from "./sprites";
import { plaquesOf } from "./plaque-items";
import type { Labels, Specification, Step } from "./types";
import type { SessionState } from "./state";
import type { Picture } from "./picture-base";
import type { PlaqueItem } from "./plaque-items";

type Subs = 0 | 1 | 2;

interface IsReadablePlanInput {
  text: number;
}

/**
 * Picks the arrangement for the canvas: label rows in one line, split in
 * two staggered sub-rows when the strings stand too close, or (phones) no
 * rows at all, the pitches then read on the note board. The text scale
 * grows until the smallest in-world text is at least 14 CSS px (12 on
 * phones). Call `fit()` every frame; it only acts when the canvas size changes.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts.filter(Boolean)), measureText)) ?? 0;
};

const listRowTexts = ({ rowTop, rowBottom }: Picture) => [...rowTop, ...rowBottom];
const listRulerTexts = ({ ruler }: Picture) => map(ruler, "text");
const writeTurnNumber = (_: unknown, index: number) => String(index);
const listLineTexts = ({ lines, slab }: Picture) => [...map(lines, "text"), slab?.text ?? ""];
const readPictureLength = ({ legend }: Picture) => legend.length;
const measurePlaque = ({ text, isBreak }: PlaqueItem) => ({ width: measure(text, SIZE.plaque), isBreak: !!isBreak });
const isLengthAboveZero = ({ rowBottom }: Picture) => rowBottom.length > 0;

export function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const { steps } = specification;
  const createPicture = (step: Step) => {
    const readPicture = (state: SessionState) => pictureOf(labels, step, state);
    return map(samplesOf(specification, step), readPicture);
  };
  const pictures = flatMap(steps, createPicture);
  const stringCount = max(map(steps, "turns")) ?? 6;
  const createPlaque = (step: Step) => map(plaquesOf(labels, step), measurePlaque);
  return {
    stringCount,
    row: widest(flatMap(pictures, listRowTexts), SIZE.row),
    ruler: widest(flatMap(pictures, listRulerTexts), SIZE.ruler),
    index: widest(map(Array.from({ length: stringCount }), writeTurnNumber), SIZE.index),
    line: widest(flatMap(pictures, listLineTexts), SIZE.line),
    legend: widest(flatMap(pictures, "legend"), SIZE.legend),
    legendRows: max(map(pictures, readPictureLength)) ?? 1,
    plaques: map(steps, createPlaque),
    isBottom: some(pictures, isLengthAboveZero),
  };
}

interface Choice {
  readonly isTall: boolean;
  readonly subs: 0 | 1 | 2;
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dimensions: Dimensions, choice: Choice, width: number, height: number, pixels: number) {
  const step = (textScale: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(dimensions, { ...choice, textScale });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale
      ? { plan, text: (MIN_SIZE * textScale * ppu) / 1.5 }
      : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 16);
}

type PlaceFunction = (plan: Plan) => void;

export function createLayout(stage: IsometricStage, dimensions: Dimensions, place: PlaceFunction) {
  const seen = { width: 0, height: 0 };
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    if (width <= 0 || height <= 0 || (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1)) return;
    Object.assign(seen, { width, height });
    const isCurrentlyTall = isTall(width, height);
    const pixels = isCurrentlyTall && width < 500 ? 12 : 14;
    const createTry = (subs: Subs) => settle(dimensions, { isTall: isCurrentlyTall, subs }, width, height, pixels);
    const tries = map(isCurrentlyTall ? ([1, 2, 0] as const) : ([1, 2] as const), createTry);
    const isReadablePlan = ({ text }: IsReadablePlanInput) => text >= pixels - 0.05;
    // Of the arrangements that reach the size, the one that needs the least enlarging (the first on a tie).
    const plan = (minBy(filter(tries, isReadablePlan), "plan.textScale") ?? maxBy(tries, "text") ?? tries[0]).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
  };
  return { fit };
}
