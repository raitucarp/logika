import { compact, find, flatMap, map, max, maxBy, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, type Plan } from "./plan";
import { MIN_SIZE, SIZE, type Dimensions } from "./plan-sizes";
import { plankTexts } from "./planks";
import { gridHeight, type Expanded } from "./rounds";
import { measure } from "./sprites";
import { boardText, listHead, valueText } from "./text";
import type { Labels, Specification, DaftarStep, ListRow } from "./types";
import type { Round, SalvoRound } from "./rounds";

interface IsReadableTryInput {
  text: number;
}

/**
 * Picks the arrangement for the canvas: wide canvases try the firing sheet
 * beside the cannon row and in front of it, tall ones only in front. The
 * text scale grows until the smallest in-world text reaches 14 CSS px (12 on
 * phones). Call `fit()` every frame; it only acts when the canvas changes.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

const createSalvo = (round: Round) => (round.kind === "salvo" ? [round] : []);
const measurePlankWidth = (texts: string[]) => widest(texts, SIZE.button);

function dimensionsOf(specification: Specification, labels: Labels, expanded: Expanded): Dimensions {
  const { rounds, lists } = expanded;
  const { headRecord, headSent } = labels;
  const width = specification.cannons;
  const start = specification.start ?? 1;
  const salvos = flatMap(rounds, createSalvo);
  const listRowHeads = (daftarStep: DaftarStep) => {
    const listHeadRow = (_: ListRow, index: number) => listHead(labels, daftarStep, index);
    return [daftarStep.diagonalHead, ...map(daftarStep.rows, listHeadRow)];
  };
  const heads = [headRecord, headSent, ...flatMap(lists, listRowHeads)];
  const createValue = ({ want, source }: SalvoRound) => {
    const writeValueText = (_: boolean, index: number) => valueText(labels, source, index);
    return map(want, writeValueText);
  };
  const values = compact(flatMap(salvos, createValue));
  const createLine = (round: Round) => {
    const boardTexts = boardText(labels, round, lists);
    return [
      measure(boardTexts.title, SIZE.title),
      measure(boardTexts.big, SIZE.big),
      measure(boardTexts.sub, SIZE.sub),
    ];
  };
  const lines = flatMap(rounds, createLine);
  const measureGridHeight = ({ grid }: SalvoRound) => gridHeight(grid, lists);
  const createPlank = (round: Round) => map(plankTexts(labels, round), measurePlankWidth);
  return {
    cannonCount: width,
    rows: max(map(salvos, measureGridHeight)) ?? 1,
    head: widest(heads, SIZE.head),
    number: Math.max(measure(String(start + width - 1), SIZE.number), measure(String(start + width - 1), SIZE.head)),
    value: values.length > 0 ? widest(values, SIZE.value) : 0,
    board: max(lines) ?? 0,
    planks: map(rounds, createPlank),
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dimensions: Dimensions, isBeside: boolean, width: number, height: number, pixels: number) {
  const isTight = isTall(width, height);
  const step = (textScale: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(dimensions, { textScale, isBeside, isCompact: isTight });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale
      ? { plan, text: (MIN_SIZE * textScale * ppu) / 1.5 }
      : step(Math.max(textScale, need * 1.04), left - 1);
  };
  return step(1, 24);
}

type PlaceFunction = (plan: Plan) => void;

export function createLayout(
  stage: IsometricStage,
  specification: Specification,
  labels: Labels,
  expanded: Expanded,
  place: PlaceFunction
) {
  const seen = { width: 0, height: 0 };
  const dimensions = dimensionsOf(specification, labels, expanded);
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    if (width <= 0 || height <= 0 || (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1)) return;
    Object.assign(seen, { width, height });
    const isCurrentlyTall = isTall(width, height);
    const pixels = isCurrentlyTall && width < 500 ? 12 : 14;
    const createTry = (isBeside: boolean) => settle(dimensions, isBeside, width, height, pixels);
    const tries = map(isCurrentlyTall ? [false] : [true, false], createTry);
    const isReadableTry = ({ text }: IsReadableTryInput) => text >= pixels - 0.05;
    // Prefer the first arrangement whose text is large enough, else the one with the largest text.
    const plan = (find(tries, isReadableTry) ?? maxBy(tries, "text") ?? tries[0]).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
  };
  return { fit };
}
