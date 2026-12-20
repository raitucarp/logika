import { flatMap, map, max, range, some, sortBy, take, uniq, uniqBy } from "lodash-es";
import type { IsometricStage } from "../engine";
import { applyView, freeAspect, isTall, viewFor } from "./frame";
import { windowOf } from "./marks";
import { makePlan, MIN_SIZE, SIZE, type Dimensions, type Plan } from "./plan";
import { parseRational, showRational } from "./fractions";
import { measure } from "./sprites";
import { numberSurd, parseSurd } from "./surd";
import { fill, plaquesOf, say } from "./text";
import type { Labels, Specification, Step, Basin } from "./types";
import type { Rational } from "./fractions";

interface MeasurePlaqueTextInput {
  text: string;
}

/**
 * Picks the text scale for the canvas: it grows until the smallest in-world
 * text is at least 14 CSS px (12 on phones). Call `fit()` every frame; it
 * only acts when the canvas size changes.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

const listStepHeights = (step: Step) => [
  ...Object.values(step.set ?? {}),
  ...(step.kind === "fill" ? Object.values(step.targets) : []),
  ...(step.kind === "rope" ? step.days : []),
];

/** Every height the level names (for the width of the water and rope tags). */
function heights(specification: Specification) {
  const { steps, basins } = specification;
  const own = flatMap(steps, listStepHeights);
  return uniq([...map(basins, "start"), ...own]);
}

const createAsk = (step: Step) => (step.kind === "higher" || step.kind === "sum" ? [step.ask] : []);
const readLength = (text: string) => -text.length;

/** Every mark label the level's windows can show around its heights, with the ✓/✕ suffix. */
function markTexts(specification: Specification, labels: Labels) {
  const grid = map(specification.grid, parseRational);
  const asks = flatMap(specification.steps, createAsk);
  const listMarksAroundHeight = (character: string) => {
    const readWindow = (z: number) =>
      windowOf(grid, z, parseRational(specification.base), numberSurd(parseSurd(character)));
    return flatMap(range(grid.length), readWindow);
  };
  const around = flatMap([...heights(specification), ...asks], listMarksAroundHeight);
  const createText = (rational: Rational) => `${showRational(rational)}${labels.badMark}`;
  const texts = map(
    uniqBy([...around, ...windowOf(grid, 0, parseRational(specification.base), 0)], showRational),
    createText
  );
  return take(sortBy(texts, readLength), 12);
}

const readBasinSign = ({ sign, name }: Basin) => sign ?? name;
const measurePlaqueText = ({ text }: MeasurePlaqueTextInput) => measure(text, SIZE.plaque);

function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const { ropeTag, waterUp } = labels;
  const { basins, steps } = specification;
  const values = map(heights(specification), say);
  const hasRopeStep = ({ id }: Basin) => some(steps, { kind: "rope", basin: id });
  const roped = map(basins, hasRopeStep);
  const writeRopeTag = (value: string) => fill(ropeTag, { v: value });
  const ropes = some(roped) ? map(values, writeRopeTag) : [];
  const writeWaterTag = (value: string) => fill(waterUp, { v: value });
  const createPlaque = (step: Step) => map(plaquesOf(labels, specification, step), measurePlaqueText);
  return {
    mark: widest(markTexts(specification, labels), SIZE.mark),
    tag: widest(map(values, writeWaterTag), SIZE.tag),
    rope: ropes.length > 0 ? widest(ropes, SIZE.tag) : 0,
    name: widest(map(basins, readBasinSign), SIZE.name),
    plaques: map(steps, createPlaque),
    roped,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dimensions: Dimensions, isTall: boolean, width: number, height: number, pixels: number) {
  const step = (textScale: number, left: number): Plan => {
    const plan = makePlan(dimensions, { textScale, isTall, aspect: freeAspect(width, height) });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale ? plan : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 16);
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
    const plan = settle(dimensions, isCurrentlyTall, width, height, isCurrentlyTall && width < 500 ? 12 : 14);
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
  };
  return { fit };
}
