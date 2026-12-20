import { filter, find, flatMap, map, max, maxBy, minBy, range, uniq } from "lodash-es";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { KEYS, keyText } from "./keypad";
import { makePlan, type Plan } from "./plan";
import { MIN_SIZE, SIZE, type Dimensions } from "./plan-sizes";
import { halves, oddOf, thirds, toSeat } from "./rules";
import { measure } from "./sprites";
import { boardText, type BoardView } from "./text";
import { callCount, callRule, fill } from "./seat-text";
import type { Call, Labels, Specification } from "./types";
import type { KeyDefinition } from "./keypad";

interface IsReadableTryInput {
  text: number;
}

interface HasModestTextScaleInput {
  plan: Plan;
}

/**
 * Picks the arrangement for the canvas: wide canvases show ten seats with
 * the board beside the bank, tall ones the board and keypad below the jalur
 * and as many seats (eight down to three) as keep the pieces near their own
 * size. The text scale grows until the smallest in-world text reaches 14 CSS
 * px (12 on phones). Call `fit()` every frame; it only acts on a new size.
 */

const widest = (texts: string[], size: number) => {
  const measureText = (text: string) => measure(text, size);
  return max(map(uniq(texts), measureText)) ?? 0;
};

/** The longest halving work a call can show on the board. */
function fullWork(specification: Specification, call: Call) {
  const x = call.at ?? 0;
  const seat = toSeat(callCount(call), x);
  const chain = [...(callCount(call) === "kode" ? [x] : []), ...halves(seat)];
  return callRule(specification, call) === "duatiga" ? [...chain, ...thirds(oddOf(seat)).slice(1)] : chain;
}

/** Every board the level may show, at its own sizes. */
function deskWidth(specification: Specification, labels: Labels) {
  const { board, race } = specification;
  const base: BoardView = { phase: "naik", item: 0, call: 0, typed: "", work: [], time: 999, isTall: false };
  const listRowerViews = (item: number) => [
    { ...base, item },
    { ...base, item, typed: "99999" },
  ];
  const listCallViews = (otherCall: Call, call: number) => [
    { ...base, phase: "pacu" as const, call },
    { ...base, phase: "pacu" as const, call, isTall: true },
    { ...base, phase: "pacu" as const, call, typed: otherCall.at === undefined ? "99999" : "0,000" },
    { ...base, phase: "pacu" as const, call, work: fullWork(specification, otherCall) },
  ];
  const views: BoardView[] = [
    ...flatMap(range(board?.rowers.length ?? 0), listRowerViews),
    ...flatMap(race?.calls ?? [], listCallViews),
    { ...base, phase: "selesai" },
  ];
  const measureBoardTexts = (boardView: BoardView) => {
    const boardTexts = boardText(labels, specification, boardView);
    return [
      measure(boardTexts.title, SIZE.title),
      measure(boardTexts.big, SIZE.big),
      measure(boardTexts.sub, SIZE.sub),
    ];
  };
  const all = flatMap(views, measureBoardTexts);
  return max(all) ?? 0;
}

const isNotEmpty = ({ id }: KeyDefinition) => id !== "empty";

function dimensionsOf(specification: Specification, labels: Labels): Dimensions {
  const { pairText, corner, pagePrevious, pageNext, keyEmpty } = labels;
  const { table } = specification;
  const writeKeyText = ({ id }: KeyDefinition) => keyText(labels, id);
  const small = map(KEYS.filter(isNotEmpty), writeKeyText);
  return {
    item: measure(fill(pairText, { n: "0", m: "00" }), SIZE.item),
    number: measure("000", SIZE.number),
    cell: measure("000", SIZE.cell),
    head: measure("0", SIZE.head),
    corner: measure(corner, SIZE.head),
    desk: deskWidth(specification, labels),
    arrow: widest([pagePrevious, pageNext], SIZE.arrow),
    key: widest(small, SIZE.key),
    wideKey: measure(keyEmpty, SIZE.key),
    rows: table.rows,
    columns: table.columns,
  };
}

interface Choice {
  readonly isTall: boolean;
  readonly visibleSeats: number;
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

const hasModestTextScale = ({ plan }: HasModestTextScaleInput) => plan.textScale <= 1.35;
const readTextScale = ({ plan }: HasModestTextScaleInput) => plan.textScale;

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
    const pixels = isCurrentlyTall && width < 500 ? 12 : 14;
    const createTry = (win: number) =>
      settle(dimensions, { isTall: isCurrentlyTall, visibleSeats: win }, width, height, pixels);
    // The widest window whose text is large enough without blowing the text scale up (the boats would look tiny).
    const tries = map(isCurrentlyTall ? [8, 6, 5, 4, 3] : [10], createTry);
    const isReadableTry = ({ text }: IsReadableTryInput) => text >= pixels - 0.05;
    const ok = filter(tries, isReadableTry);
    const plan = (find(ok, hasModestTextScale) ?? minBy(ok, readTextScale) ?? maxBy(tries, "text") ?? tries[0]).plan;
    place(plan);
    applyView(stage, viewFor(plan.box, width, height), width, height);
  };
  return { fit };
}
