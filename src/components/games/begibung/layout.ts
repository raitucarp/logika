import { compact, map, max, orderBy, range, sum, take, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor, type ScreenBox } from "./frame";
import { planPanel, type ButtonId, type PanelDims } from "./panel-plan";
import { MIN_SIZE, planRows, rowsWidth, SIZE, SY, SZ, type RowDims } from "./plan";
import { windowOf, twoWays } from "./sets";
import { measure } from "./sprites";
import { buttonText, num } from "./text";
import type { Labels, Row, SetKey, Step } from "./types";

/**
 * Picks the arrangement for the canvas and the step: wide canvases show
 * seven members of an endless row, tall ones five. The text scale grows
 * until the smallest in-world text reaches 14 CSS px (12 on phones). Call
 * `fit()` every frame (it only acts when the canvas size changes) and
 * `refit()` when a new step opens.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (text) => measure(text, size))) ?? 0;

/** Members of an endless row shown at once (ℤ is centred on 0, so its count is odd). */
export const windowFor = (set: SetKey, isTall: boolean) => match(isTall).when(() => isTall, () => set === "int" ? 3 : 4).otherwise(() => 7);

export function buttonsOf(step: Step): ButtonId[] {
  return match(step)
    .with({ kind: "pasang" }, (pasangStep) => compact<ButtonId>(["count", pasangStep.flip ? "flip" : null, pasangStep.rows.some(({ endless }) => endless) ? null : "uneven", "serve"]))
    .with({ kind: "rantai" }, ({ chained }) => compact<ButtonId>(["count", chained ? null : "chain"]))
    .with({ kind: "aturan" }, (): ButtonId[] => ["count", "serve"])
    .exhaustive();
}

function finiteDims(row: Row, labels: Labels): RowDims {
  const { emptyRow, dots } = labels;
  const { items, kind, endless, sign } = row;
  const breaks = range(1, Math.max(1, items.length)).filter((index) => (items[index].group ?? 0) !== (items[index - 1].group ?? 0));
  return {
    kind,
    n: items.length,
    endless: !!endless,
    hasTwoWays: false,
    isFar: false,
    breaks,
    itemW: widest(map(items, "text"), SIZE.item),
    farW: 0,
    signW: measure(sign, SIZE.sign),
    emptyW: measure(emptyRow, SIZE.item),
    dotsW: measure(dots, SIZE.dots),
  };
}

function dimsOf(step: Step, labels: Labels, isTall: boolean): { rows: RowDims[]; panel: PanelDims } {
  const { dots, rules, kindWord, keyAnswer, keyFail, keyProbe, keyMinus, keyBack } = labels;
  const buttons = map(buttonsOf(step), (id) => ({ id, w: measure(buttonText(labels, id), SIZE.button) }));
  if (step.kind !== "aturan") return { rows: map(step.rows, (row: Row) => finiteDims(row, labels)), panel: { cards: [], keypad: null, buttons } };
  const rows = map(step.rows, ({ kind, set, sign }): RowDims => ({
    kind,
    n: windowFor(set, isTall),
    endless: true,
    hasTwoWays: twoWays(set),
    isFar: true,
    breaks: [],
    itemW: widest(map(windowOf(set, windowFor(set, isTall) + 2), num), SIZE.item),
    farW: measure("−999", SIZE.item),
    signW: measure(sign, SIZE.sign),
    emptyW: 0,
    dotsW: measure(dots, SIZE.dots),
  }));
  const cards = map(step.cards, (card) => {
    const rule = rules[card.rule];
    return { w: Math.max(measure(rule.sign, SIZE.card), rule.sub ? measure(rule.sub, SIZE.sub) : 0), hasTwo: !!rule.sub };
  });
  const words = map(step.rows, ({ kind }) => kindWord[kind]);
  const actions = [keyAnswer, keyFail, ...map(words, (word) => keyProbe.replace("{w}", word))];
  const keypad = { digitW: widest(["0", keyMinus, keyBack], SIZE.key), actionW: widest(actions, SIZE.key), dispW: measure("−999", SIZE.key) };
  return { rows, panel: { cards, keypad, buttons } };
}

export function makePlan(step: Step, labels: Labels, k: number, isCurrentlyTall: boolean) {
  const dims = dimsOf(step, labels, isCurrentlyTall);
  const rows = planRows(dims.rows, k, isCurrentlyTall);
  const pair = sum(take(orderBy(map(dims.panel.cards, "w"), [], ["desc"]), 2)) * k + 1.1;
  const panel = planPanel(dims.panel, k, isCurrentlyTall, rows.bottom - 0.3, Math.max(rowsWidth(rows), isCurrentlyTall ? 5.5 : 9, pair));
  const box: ScreenBox = { sx0: Math.min(rows.x0, panel.x0), sx1: Math.max(rows.x1, panel.x1), sy0: panel.bottom, sy1: rows.top };
  const lastZ = (panel.bottom - SY * 0.1) / -SZ;
  const scenery = { x0: box.sx0 - 1.4, x1: box.sx1 + 1.4, z0: (rows.rows[0]?.z ?? 0) - 1.6, z1: lastZ + 1 };
  return { k, isTall: isCurrentlyTall, step, rows, panel, box, scenery };
}

export type Plan = ReturnType<typeof makePlan>;

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(step: Step, labels: Labels, isTall: boolean, width: number, height: number, px: number) {
  const go = (k: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(step, labels, k, isTall);
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, text: (MIN_SIZE * k * ppu) / 1.5 } : go(Math.max(k, need * 1.04), left - 1);
  };
  return go(1, 8);
}

export function createLayout(stage: IsoStage, labels: Labels, step: () => Step, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const fit = (isForced = false) => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (!isForced && Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const isCurrentlyTall = isTall(w, h);
    const px = isCurrentlyTall && w < 500 ? 12 : 14;
    const best = settle(step(), labels, isCurrentlyTall, w, h, px);
    place(best.plan);
    applyView(stage, viewFor(best.plan.box, w, h), w, h);
  };
  return { fit: () => fit(false), refit: () => fit(true) };
}
