import { find, map, max, maxBy, range, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dimensions, type Plan } from "./plan";
import { totalSlots } from "./slots";
import { measure } from "./sprites";
import { fill, plaquesOf, slotTexts } from "./text";
import type { Labels, Specification, Step } from "./types";

interface MeasurePlaqueTextInput {
  text: string;
}

interface IsTextLargeEnoughInput {
  text: number;
}

/**
 * Picks the arrangement for the canvas: as many slots as fit while the
 * smallest in-world text stays at least 14 CSS px (12 on phones); when not
 * every slot fits, the window pages. The text scale grows until that size is
 * reached. Call `fit()` every frame; it only acts when the canvas size changes.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

const measurePlaqueText = ({ text }: MeasurePlaqueTextInput) => measure(text, SIZE.plaque);

function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const { islandSign, firstIsland, secondIsland, pagePrevious, pageNext } = labels;
  const { first, second, steps } = specification;
  const isles = [
    fill(islandSign, { island: firstIsland, set: first.set }),
    fill(islandSign, { island: secondIsland, set: second.set }),
  ];
  const createPlaque = (step: Step) => map(plaquesOf(labels, specification, step), measurePlaqueText);
  return {
    label: widest(slotTexts(labels, specification), SIZE.label),
    island: widest(isles, SIZE.island),
    plaques: map(steps, createPlaque),
    arrow: widest([pagePrevious, pageNext], SIZE.arrow),
  };
}

interface Choice {
  readonly isTall: boolean;
  readonly visibleSlots: number;
  readonly isPaged: boolean;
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
  const total = totalSlots(specification);
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    if (width <= 0 || height <= 0 || (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1)) return;
    Object.assign(seen, { width, height });
    const isCurrentlyTall = isTall(width, height);
    const pixels = isCurrentlyTall && width < 500 ? 12 : 14;
    const most = Math.min(total, isCurrentlyTall ? 5 : total);
    const windows = uniq([most, ...range(most - 1, Math.min(3, most) - 1, -1)]);
    const createTry = (win: number) =>
      settle(dimensions, { isTall: isCurrentlyTall, visibleSlots: win, isPaged: win < total }, width, height, pixels);
    const tries = map(windows, createTry);
    const isTextLargeEnough = ({ text }: IsTextLargeEnoughInput) => text >= pixels - 0.05;
    const plan = (find(tries, isTextLargeEnough) ?? maxBy(tries, "text") ?? tries[0]).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
  };
  return { fit };
}
