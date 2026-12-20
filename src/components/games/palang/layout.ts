import { constant, flatMap, map, max, maxBy, range, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dimensions, type Plan } from "./plan";
import { subsets } from "./rules-subsets";
import { measure } from "./sprites";
import { fill, tagOf } from "./text";
import type { Labels, Specification, Step, TebakStep, PilihStep } from "./types";
import { plaqueTexts, signTexts } from "./layout-helpers";

/**
 * Picks the arrangement for the canvas (plaques beside the table on wide
 * canvases, below it on tall ones) and grows the text scale until the
 * smallest in-world text reaches 14 CSS px (12 on phones). Call `fit()`
 * every frame; it only acts when the canvas size changes.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

const whenTebakCount = ({ clues }: TebakStep) => (clues ?? []).length;
const whenPilihCount = ({ options }: PilihStep) => options.length;

/** How many plaques a step shows. */
const plaqueCountOf = ({ tags }: Specification, step: Step) => {
  const whenHitungOrJebak = () => subsets(tags.length).length;
  return match(step)
    .with({ kind: "tebak" }, whenTebakCount)
    .with({ kind: "tuding" }, constant(3))
    .with({ kind: "coba" }, constant(1))
    .with({ kind: "diri" }, constant(0))
    .with({ kind: "hitung" }, { kind: "jebak" }, whenHitungOrJebak)
    .with({ kind: "pilih" }, whenPilihCount)
    .exhaustive();
};

/** The most plaques any step shows at once. */
export const plaqueCount = (specification: Specification) => {
  const readPlaqueCount = (step: Step) => plaqueCountOf(specification, step);
  return max(map(specification.steps, readPlaqueCount)) ?? 3;
};

function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const { tags, steps, endless } = specification;
  const createHouseTag = (x: number) => tagOf(tags, x);
  const houseTags = map(range(tags.length), createHouseTag);
  const listRowNames = (houseTag: string) => [
    fill(labels.rowName, { h: houseTag }),
    fill(labels.claimName, { h: houseTag }),
    fill(labels.unmaskName, { h: houseTag }),
  ];
  const names = [...flatMap(houseTags, listRowNames), labels.abarName, labels.dName, labels.dotsDown, labels.corner];
  const count = plaqueCount(specification);
  const listStepPlaqueTexts = (step: Step) => plaqueTexts(labels, specification, step);
  const listStepSignTexts = (step: Step) => signTexts(labels, specification, step);
  return {
    name: widest(names, SIZE.name),
    cell: widest([...houseTags, labels.cellOut, labels.cellUnknown], SIZE.cell),
    head: widest(houseTags, SIZE.head),
    plaque: widest(flatMap(steps, listStepPlaqueTexts), SIZE.plaque),
    sign: widest(flatMap(steps, listStepSignTexts), SIZE.sign),
    size: tags.length,
    plaques: count,
    columns: 1,
    endless: !!endless,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dimensions: Dimensions, isTall: boolean, width: number, height: number, pixels: number) {
  const step = (textScale: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(dimensions, { isTall, textScale });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale
      ? { plan, text: (MIN_SIZE * textScale * ppu) / 1.5 }
      : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 10);
}

/** Many plaques may stand in one column or two: the arrangement with the larger text wins. */
const best = (dimensions: Dimensions, isTall: boolean, width: number, height: number, pixels: number) => {
  const settleColumns = (columns: number) => settle({ ...dimensions, columns }, isTall, width, height, pixels);
  return (
    maxBy(map(dimensions.plaques > 4 ? [1, 2] : [1], settleColumns), "text")?.plan ??
    makePlan(dimensions, { isTall, textScale: 1 })
  );
};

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
    const plan = best(dimensions, isCurrentlyTall, width, height, isCurrentlyTall && width < 500 ? 12 : 14);
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
  };
  return { fit, dims: dimensions };
}
