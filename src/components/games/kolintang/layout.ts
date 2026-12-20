import { compact, flatMap, map, max, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { booksByStep, cantorCounter } from "./course";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dimensions, type Plan } from "./plan";
import { positionOf } from "./rules";
import { measure } from "./sprites";
import { cardName, cellText, counterName, fill } from "./card-text";
import type { Book, Labels, Specification, Step } from "./types";
import { lanes, plaqueTexts, signTexts } from "./layout-helpers";

/**
 * Picks the arrangement for the canvas (plaques beside the array on wide
 * canvases, below it on tall ones) and grows the text scale until the
 * smallest in-world text reaches 14 CSS px (12 on phones). Call `fit()`
 * every frame; it only acts when the canvas size changes.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const { steps } = specification;
  const books = booksByStep(specification);
  const all = [specification.book, ...books];
  const createCard = (book: Book) => {
    const nameLaneCard = (lane: number) => cardName(labels, book.mode, lane + 1);
    return map(lanes(book), nameLaneCard);
  };
  const cards = flatMap(all, createCard);
  const listCardNameVariants = (name: string) => [
    name,
    fill(labels.nameBeaten, { name }),
    fill(labels.nameSame, { name }),
  ];
  const listModeTexts = ({ mode }: Book) => [counterName(labels, mode), labels.modes[mode].corner];
  const names = [...flatMap(cards, listCardNameVariants), ...flatMap(all, listModeTexts)];
  const createBluff = (step: Step, index: number) =>
    step.kind === "tanya" && step.bluff
      ? fill(labels.bluffName, { card: cardName(labels, books[index].mode, step.cardNumber) })
      : null;
  const bluffs = compact(map(steps, createBluff));
  const createCell = (book: Book) => {
    const listCardCellTexts = (card: number[]) => {
      const writeCardCellText = (cellValue: number, index: number) =>
        cellText(labels, book.mode, cellValue, positionOf(book, index));
      return map(card, writeCardCellText);
    };
    const writeCounterCellText = (cellValue: number | null, index: number) =>
      cellText(labels, book.mode, cellValue ?? 0, positionOf(book, index));
    return [...flatMap(book.cards, listCardCellTexts), ...map(cantorCounter(book), writeCounterCellText)];
  };
  const cells = flatMap(all, createCell);
  const listLanePositions = (book: Book) => {
    const writeLanePosition = (lane: number) => String(positionOf(book, lane));
    return map(lanes(book), writeLanePosition);
  };
  const listStepPlaqueTexts = (step: Step, index: number) => plaqueTexts(labels, books[index], step);
  const listStepSignTexts = (step: Step, index: number) => signTexts(labels, books[index], step);
  return {
    name: widest([...names, ...bluffs, labels.dotsDown], SIZE.name),
    cell: widest([...cells, labels.unknownCell, labels.backCell], SIZE.cell),
    head: widest(flatMap(all, listLanePositions), SIZE.head),
    plaque: widest(flatMap(steps, listStepPlaqueTexts), SIZE.plaque),
    sign: widest(flatMap(steps, listStepSignTexts), SIZE.sign),
    size: max(map(all, "size")) ?? 4,
    plaques: plaqueCount(specification, labels),
  };
}

/** The most plaques any step shows at once. */
export function plaqueCount(specification: Specification, labels: Labels) {
  const books = booksByStep(specification);
  const countStepPlaques = (step: Step, index: number) =>
    plaqueTexts(labels, books[index], step).length / (step.kind === "susun" ? books[index].size : 1);
  return max(map(specification.steps, countStepPlaques)) ?? 3;
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dimensions: Dimensions, isTall: boolean, width: number, height: number, pixels: number) {
  const step = (textScale: number, left: number): Plan => {
    const plan = makePlan(dimensions, { isTall, textScale });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale ? plan : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 10);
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
