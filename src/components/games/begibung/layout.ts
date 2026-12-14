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

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

/** Members of an endless row shown at once (ℤ is centred on 0, so its count is odd). */
export const windowFor = (set: SetKey, tall: boolean) => (tall ? (set === "int" ? 3 : 4) : 7);

export function buttonsOf(step: Step): ButtonId[] {
  return match(step)
    .with({ kind: "pasang" }, (s) => compact<ButtonId>(["count", s.flip ? "flip" : null, s.rows.some((r) => r.endless) ? null : "uneven", "serve"]))
    .with({ kind: "rantai" }, (s) => compact<ButtonId>(["count", s.chained ? null : "chain"]))
    .with({ kind: "aturan" }, (): ButtonId[] => ["count", "serve"])
    .exhaustive();
}

function finiteDims(row: Row, labels: Labels): RowDims {
  const breaks = range(1, Math.max(1, row.items.length)).filter((i) => (row.items[i].group ?? 0) !== (row.items[i - 1].group ?? 0));
  return {
    kind: row.kind,
    n: row.items.length,
    endless: !!row.endless,
    twoWays: false,
    far: false,
    breaks,
    itemW: widest(map(row.items, "text"), SIZE.item),
    farW: 0,
    signW: measure(row.sign, SIZE.sign),
    emptyW: measure(labels.emptyRow, SIZE.item),
    dotsW: measure(labels.dots, SIZE.dots),
  };
}

function dimsOf(step: Step, labels: Labels, tall: boolean): { rows: RowDims[]; panel: PanelDims } {
  const buttons = map(buttonsOf(step), (id) => ({ id, w: measure(buttonText(labels, id), SIZE.button) }));
  if (step.kind !== "aturan") return { rows: map(step.rows, (r: Row) => finiteDims(r, labels)), panel: { cards: [], keypad: null, buttons } };
  const rows = map(step.rows, (r): RowDims => ({
    kind: r.kind,
    n: windowFor(r.set, tall),
    endless: true,
    twoWays: twoWays(r.set),
    far: true,
    breaks: [],
    itemW: widest(map(windowOf(r.set, windowFor(r.set, tall) + 2), num), SIZE.item),
    farW: measure("−999", SIZE.item),
    signW: measure(r.sign, SIZE.sign),
    emptyW: 0,
    dotsW: measure(labels.dots, SIZE.dots),
  }));
  const cards = map(step.cards, (c) => {
    const w = labels.rules[c.rule];
    return { w: Math.max(measure(w.sign, SIZE.card), w.sub ? measure(w.sub, SIZE.sub) : 0), two: !!w.sub };
  });
  const words = map(step.rows, (r) => labels.kindWord[r.kind]);
  const actions = [labels.keyAnswer, labels.keyFail, ...map(words, (w) => labels.keyProbe.replace("{w}", w))];
  const keypad = { digitW: widest(["0", labels.keyMinus, labels.keyBack], SIZE.key), actionW: widest(actions, SIZE.key), dispW: measure("−999", SIZE.key) };
  return { rows, panel: { cards, keypad, buttons } };
}

export function makePlan(step: Step, labels: Labels, k: number, tall: boolean) {
  const d = dimsOf(step, labels, tall);
  const rows = planRows(d.rows, k, tall);
  const pair = sum(take(orderBy(map(d.panel.cards, "w"), [], ["desc"]), 2)) * k + 1.1;
  const panel = planPanel(d.panel, k, tall, rows.bottom - 0.3, Math.max(rowsWidth(rows), tall ? 5.5 : 9, pair));
  const box: ScreenBox = { sx0: Math.min(rows.x0, panel.x0), sx1: Math.max(rows.x1, panel.x1), sy0: panel.bottom, sy1: rows.top };
  const lastZ = (panel.bottom - SY * 0.1) / -SZ;
  const scenery = { x0: box.sx0 - 1.4, x1: box.sx1 + 1.4, z0: (rows.rows[0]?.z ?? 0) - 1.6, z1: lastZ + 1 };
  return { k, tall, step, rows, panel, box, scenery };
}

export type Plan = ReturnType<typeof makePlan>;

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(step: Step, labels: Labels, tall: boolean, w: number, h: number, px: number) {
  const go = (k: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(step, labels, k, tall);
    const ppu = viewFor(plan.box, w, h).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, text: (MIN_SIZE * k * ppu) / 1.5 } : go(Math.max(k, need * 1.04), left - 1);
  };
  return go(1, 8);
}

export function createLayout(stage: IsoStage, labels: Labels, step: () => Step, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const fit = (force = false) => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (!force && Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const tall = isTall(w, h);
    const px = tall && w < 500 ? 12 : 14;
    const best = settle(step(), labels, tall, w, h, px);
    place(best.plan);
    applyView(stage, viewFor(best.plan.box, w, h), w, h);
  };
  return { fit: () => fit(false), refit: () => fit(true) };
}
