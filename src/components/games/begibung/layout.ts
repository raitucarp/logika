import { compact, constant, map, orderBy, sum, take } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage } from "../engine";
import { applyView, isTall, viewFor, type ScreenBox } from "./frame";
import { planPanel, type ButtonId, type PanelDimensions } from "./panel-plan";
import { MIN_SIZE, planRows, rowsWidth, SIZE, screenY, otherSize } from "./plan";
import { type RowDimensions } from "./row-cells";
import { windowOf, twoWays } from "./sets";
import { measure } from "./sprites";
import { buttonText, number } from "./text";
import type { Labels, Row, SetKey, Step, PasangStep, RantaiStep, SetRow, Card } from "./types";
import { finiteDimensions, widest } from "./layout-helpers";

/** Members of an endless row shown at once (ℤ is centred on 0, so its count is odd). */
export const windowFor = (set: SetKey, isTall: boolean) => {
  const whenTall = () => (set === "int" ? 3 : 4);
  return match(isTall).when(constant(isTall), whenTall).otherwise(constant(7));
};

const whenPasang = (pasangStep: PasangStep) => {
  const hasEndless = ({ endless }: Row) => endless;
  return compact<ButtonId>([
    "count",
    pasangStep.flip ? "flip" : null,
    pasangStep.rows.some(hasEndless) ? null : "uneven",
    "serve",
  ]);
};
const whenRantai = ({ chained }: RantaiStep) => compact<ButtonId>(["count", chained ? null : "chain"]);
const whenAturan = (): ButtonId[] => ["count", "serve"];

export function buttonsOf(step: Step): ButtonId[] {
  return match(step)
    .with({ kind: "pasang" }, whenPasang)
    .with({ kind: "rantai" }, whenRantai)
    .with({ kind: "aturan" }, whenAturan)
    .exhaustive();
}

function dimensionsOf(step: Step, labels: Labels, isTall: boolean): { rows: RowDimensions[]; panel: PanelDimensions } {
  const { dots, rules, kindWord, keyAnswer, keyFail, keyProbe, keyMinus, keyBack } = labels;
  const createButton = (id: ButtonId) => ({ id, width: measure(buttonText(labels, id), SIZE.button) });
  const buttons = map(buttonsOf(step), createButton);
  if (step.kind !== "aturan") {
    const measureFiniteRow = (row: Row) => finiteDimensions(row, labels);
    return { rows: map(step.rows, measureFiniteRow), panel: { cards: [], keypad: null, buttons } };
  }
  const measureEndlessRow = ({ kind, set, sign }: SetRow): RowDimensions => ({
    kind,
    itemCount: windowFor(set, isTall),
    endless: true,
    hasTwoWays: twoWays(set),
    isFar: true,
    breaks: [],
    itemWidth: widest(map(windowOf(set, windowFor(set, isTall) + 2), number), SIZE.item),
    farWidth: measure("−999", SIZE.item),
    signWidth: measure(sign, SIZE.sign),
    emptyWidth: 0,
    dotsWidth: measure(dots, SIZE.dots),
  });
  const rows = map(step.rows, measureEndlessRow);
  const createCard = (card: Card) => {
    const rule = rules[card.rule];
    return {
      width: Math.max(measure(rule.sign, SIZE.card), rule.sub ? measure(rule.sub, SIZE.sub) : 0),
      hasTwo: !!rule.sub,
    };
  };
  const cards = map(step.cards, createCard);
  const createWord = ({ kind }: SetRow) => kindWord[kind];
  const words = map(step.rows, createWord);
  const toProbeText = (word: string) => keyProbe.replace("{w}", word);
  const actions = [keyAnswer, keyFail, ...map(words, toProbeText)];
  const keypad = {
    digitWidth: widest(["0", keyMinus, keyBack], SIZE.key),
    actionWidth: widest(actions, SIZE.key),
    displayWidth: measure("−999", SIZE.key),
  };
  return { rows, panel: { cards, keypad, buttons } };
}

export function makePlan(step: Step, labels: Labels, textScale: number, isCurrentlyTall: boolean) {
  const dimensions = dimensionsOf(step, labels, isCurrentlyTall);
  const rows = planRows(dimensions.rows, textScale, isCurrentlyTall);
  const pair = sum(take(orderBy(map(dimensions.panel.cards, "width"), [], ["desc"]), 2)) * textScale + 1.1;
  const panel = planPanel(
    dimensions.panel,
    textScale,
    isCurrentlyTall,
    rows.bottom - 0.3,
    Math.max(rowsWidth(rows), isCurrentlyTall ? 5.5 : 9, pair)
  );
  const box: ScreenBox = {
    screenX0: Math.min(rows.x0, panel.x0),
    screenX1: Math.max(rows.x1, panel.x1),
    screenY0: panel.bottom,
    screenY1: rows.top,
  };
  const lastZ = (panel.bottom - screenY * 0.1) / -otherSize;
  const scenery = { x0: box.screenX0 - 1.4, x1: box.screenX1 + 1.4, z0: (rows.rows[0]?.z ?? 0) - 1.6, z1: lastZ + 1 };
  return { textScale, isTall: isCurrentlyTall, step, rows, panel, box, scenery };
}

export type Plan = ReturnType<typeof makePlan>;

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(step: Step, labels: Labels, isTall: boolean, width: number, height: number, pixels: number) {
  const go = (textScale: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(step, labels, textScale, isTall);
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (pixels * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= textScale
      ? { plan, text: (MIN_SIZE * textScale * ppu) / 1.5 }
      : go(Math.max(textScale, need * 1.04), left - 1);
  };
  return go(1, 8);
}

type StepFunction = () => Step;

type PlaceFunction = (plan: Plan) => void;

export function createLayout(stage: IsometricStage, labels: Labels, step: StepFunction, place: PlaceFunction) {
  const seen = { width: 0, height: 0 };
  const fit = (isForced = false) => {
    const { clientWidth: width, clientHeight: height } = stage.canvas;
    if (
      width <= 0 ||
      height <= 0 ||
      (!isForced && Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1)
    )
      return;
    Object.assign(seen, { width, height });
    const isCurrentlyTall = isTall(width, height);
    const pixels = isCurrentlyTall && width < 500 ? 12 : 14;
    const best = settle(step(), labels, isCurrentlyTall, width, height, pixels);
    place(best.plan);
    applyView(stage, viewFor(best.plan.box, width, height), width, height);
  };
  return { fit: () => fit(false), refit: () => fit(true) };
}
