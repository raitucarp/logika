import { flatMap, map, max, maxBy, range, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage } from "../engine";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { holders, matrixOf, subsets } from "./rules";
import { measure } from "./sprites";
import { clueText, fill, tagOf } from "./text";
import { answerText, cardText } from "./words";
import type { Labels, Spec, Step } from "./types";

/**
 * Picks the arrangement for the canvas (plaques beside the table on wide
 * canvases, below it on tall ones) and grows the text scale until the
 * smallest in-world text reaches 14 CSS px (12 on phones). Call `fit()`
 * every frame; it only acts when the canvas size changes.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

/** Every text a plaque may carry in this step. */
function plaqueTexts(labels: Labels, spec: Spec, step: Step): string[] {
  const n = spec.tags.length;
  const truth = matrixOf(spec.lists, n);
  return match(step)
    .with({ kind: "tebak" }, (s) => flatMap(s.clues ?? [], (c) => [clueText(labels, spec.tags, truth, c, false), clueText(labels, spec.tags, truth, c, true)]))
    .with({ kind: "tuding" }, (s) => [
      ...map(range(n), (y) => answerText(labels, spec, { kind: "at", y })),
      answerText(labels, spec, { kind: "far" }, s.far),
      labels.optNone,
    ])
    .with({ kind: "coba" }, () => [labels.optMustahil])
    .with({ kind: "diri" }, () => [])
    .with({ kind: "hitung" }, (s) =>
      flatMap(range(2 ** n), (i) => [cardText(labels, spec, s, i, []), cardText(labels, spec, s, i, map(range(n), (x) => (holders(truth, i).includes(x) ? i : -1)))])
    )
    .with({ kind: "jebak" }, (s) => map(range(2 ** n), (i) => cardText(labels, spec, s, i, [])))
    .with({ kind: "pilih" }, (s) => s.options)
    .exhaustive();
}

/** How many plaques a step shows. */
const plaqueCountOf = (spec: Spec, step: Step) =>
  match(step)
    .with({ kind: "tebak" }, (s) => (s.clues ?? []).length)
    .with({ kind: "tuding" }, () => 3)
    .with({ kind: "coba" }, () => 1)
    .with({ kind: "diri" }, () => 0)
    .with({ kind: "hitung" }, { kind: "jebak" }, () => subsets(spec.tags.length).length)
    .with({ kind: "pilih" }, (s) => s.options.length)
    .exhaustive();

/** Every line the sign may show in this step. */
function signTexts(labels: Labels, spec: Spec, step: Step): string[] {
  const n = spec.tags.length;
  const hs = map(range(n), (x) => tagOf(spec.tags, x));
  return match(step)
    .with({ kind: "tebak" }, () => [labels.signTebak, ...flatMap(hs, (h) => [fill(labels.signDiag, { h }), fill(labels.signAbar, { h })])])
    .with({ kind: "tuding" }, (s) => [fill(labels.signTuding, { h: tagOf(spec.tags, s.x, s.far) })])
    .with({ kind: "coba" }, (s) => map(range(n + 1), (k) => fill(labels.signCoba, { h: tagOf(spec.tags, s.x), k })))
    .with({ kind: "diri" }, () => [labels.signDiri])
    .with({ kind: "hitung" }, () => [...map(hs, (h) => fill(labels.signKartu, { h })), ...map(range(n + 1), (k) => fill(labels.signSisa, { u: 2 ** n - k, n: 2 ** n }))])
    .with({ kind: "jebak" }, () => [labels.signD, labels.signX, ...map(hs, (h) => fill(labels.signKembar, { h }))])
    .with({ kind: "pilih" }, (s) => [s.sign])
    .exhaustive();
}

/** The most plaques any step shows at once. */
export const plaqueCount = (spec: Spec) => max(map(spec.steps, (s) => plaqueCountOf(spec, s))) ?? 3;

function dimsOf(spec: Spec, labels: Labels): Dims {
  const hs = map(range(spec.tags.length), (x) => tagOf(spec.tags, x));
  const names = [
    ...flatMap(hs, (h) => [fill(labels.rowName, { h }), fill(labels.claimName, { h }), fill(labels.unmaskName, { h })]),
    labels.abarName,
    labels.dName,
    labels.dotsDown,
    labels.corner,
  ];
  const count = plaqueCount(spec);
  return {
    name: widest(names, SIZE.name),
    cell: widest([...hs, labels.cellOut, labels.cellUnknown], SIZE.cell),
    head: widest(hs, SIZE.head),
    plaque: widest(flatMap(spec.steps, (s) => plaqueTexts(labels, spec, s)), SIZE.plaque),
    sign: widest(flatMap(spec.steps, (s) => signTexts(labels, spec, s)), SIZE.sign),
    size: spec.tags.length,
    plaques: count,
    cols: 1,
    endless: !!spec.endless,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, tall: boolean, w: number, h: number, px: number) {
  const step = (k: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(dims, { tall, k });
    const ppu = viewFor(plan.box, w, h).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, text: (MIN_SIZE * k * ppu) / 1.5 } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 10);
}

/** Many plaques may stand in one column or two: the arrangement with the larger text wins. */
const best = (dims: Dims, tall: boolean, w: number, h: number, px: number) =>
  maxBy(map(dims.plaques > 4 ? [1, 2] : [1], (cols) => settle({ ...dims, cols }, tall, w, h, px)), "text")?.plan ?? makePlan(dims, { tall, k: 1 });

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const tall = isTall(w, h);
    const plan = best(dims, tall, w, h, tall && w < 500 ? 12 : 14);
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit, dims };
}
