import { compact, find, flatMap, map, max, maxBy, range, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, type Plan } from "./plan";
import { MIN_SIZE, SIZE, type Dimensions } from "./plan-sizes";
import { answerSteps } from "./rules";
import { itemAt } from "./cabinet-codes";
import { measure } from "./sprites";
import { deskText, fill, itemText } from "./text";
import type { Labels, Specification, Step } from "./types";

interface IsTextLargeEnoughInput {
  text: number;
}

/**
 * Picks the arrangement for the canvas: wide canvases show ten drawers with
 * the board beside the tray, tall ones five (or four) drawers with the board
 * below.
 * The text scale grows until the smallest in-world text reaches 14 CSS px
 * (12 on phones). Call `fit()` every frame; it only acts when the canvas
 * size changes.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

/** Every item text that may stand on a drawer front in this level. */
function itemTexts(specification: Specification, labels: Labels, cells: string[]) {
  const { steps, scheme } = specification;
  const listStepItems = (step: Step) =>
    compact([
      ...(step.kind === "tata" ? step.items : []),
      step.kind === "pesan" ? step.ask : undefined,
      step.kind === "pesan" && step.code !== undefined ? itemAt(scheme, step.code) : undefined,
    ]);
  const ids = flatMap(steps, listStepItems);
  const wide = specification.rack === "zigzag" ? [fill(labels.pairText, { n: "00", m: "00" })] : [];
  const writeItemText = (id: string) => itemText(labels, id);
  return [...map([...ids, ...cells], writeItemText), ...wide];
}

/** Every line the order board may show, at its own size. */
function deskWidth(specification: Specification, labels: Labels) {
  const { steps, scheme } = specification;
  const measureStepDeskTexts = (step: Step) => {
    const measureItemDeskTexts = (item: number) => {
      const measureChainDeskTexts = (chain: number) => {
        const code = step.kind === "pesan" ? step.code : undefined;
        if (chain === 1 && (code === undefined || answerSteps(scheme, code, []).length < 2)) return [];
        const deskTexts = deskText(labels, specification, step, { item, chain, sent: 99 });
        return [
          measure(deskTexts.title, SIZE.title),
          measure(deskTexts.big, SIZE.big),
          measure(deskTexts.sub, SIZE.sub),
        ];
      };
      return flatMap([0, 1], measureChainDeskTexts);
    };
    return flatMap(range(step.kind === "tata" ? step.items.length : 1), measureItemDeskTexts);
  };
  const all = flatMap(steps, measureStepDeskTexts);
  return max(all) ?? 0;
}

function dimensionsOf(specification: Specification, labels: Labels, rows: string[][]): Dimensions {
  const { corner, pagePrevious, pageNext, amanSign } = labels;
  const cells = flatMap(rows);
  const isBinary = specification.tray?.kind === "biner";
  const writeItemText = (id: string) => itemText(labels, id);
  return {
    item: widest(itemTexts(specification, labels, cells), SIZE.item),
    number: measure("000", SIZE.number),
    cell: Math.max(measure("000", SIZE.cell), isBinary ? widest(map(cells, writeItemText), SIZE.cell) : 0),
    head: widest(map(range(rows.length), String), SIZE.head),
    corner: specification.tray ? measure(corner[specification.tray.kind], SIZE.head) : 0,
    desk: deskWidth(specification, labels),
    arrow: widest([pagePrevious, pageNext], SIZE.arrow),
    button: measure(amanSign, SIZE.button),
    rows: map(rows, "length"),
    hasColumnHeads: !!specification.tray && !isBinary,
  };
}

interface Choice {
  readonly isTall: boolean;
  readonly visibleDrawers: number;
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
  rows: string[][],
  place: PlaceFunction
) {
  const seen = { width: 0, height: 0 };
  const dimensions = dimensionsOf(specification, labels, rows);
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    if (width <= 0 || height <= 0 || (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1)) return;
    Object.assign(seen, { width, height });
    const isCurrentlyTall = isTall(width, height);
    const pixels = isCurrentlyTall && width < 500 ? 12 : 14;
    const createTry = (win: number) =>
      settle(dimensions, { isTall: isCurrentlyTall, visibleDrawers: win }, width, height, pixels);
    // Tall canvases show five drawers, or four when five would make the text too small.
    const tries = map(isCurrentlyTall ? [5, 4] : [10], createTry);
    const isTextLargeEnough = ({ text }: IsTextLargeEnoughInput) => text >= pixels - 0.05;
    const plan = (find(tries, isTextLargeEnough) ?? maxBy(tries, "text") ?? tries[0]).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
  };
  return { fit };
}
