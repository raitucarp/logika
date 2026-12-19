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

const widest = (texts: string[], size: number) => max(map(uniq(texts), (text) => measure(text, size))) ?? 0;

/** Every text a plaque may carry in this step. */
function plaqueTexts(labels: Labels, spec: Spec, step: Step): string[] {
  const { tags, lists } = spec;
  const n = tags.length;
  const truth = matrixOf(lists, n);
  return match(step)
    .with({ kind: "tebak" }, ({ clues }) => flatMap(clues ?? [], (clueCard) => [clueText(labels, tags, truth, clueCard, false), clueText(labels, tags, truth, clueCard, true)]))
    .with({ kind: "tuding" }, ({ far }) => [
      ...map(range(n), (y) => answerText(labels, spec, { kind: "at", y })),
      answerText(labels, spec, { kind: "far" }, far),
      labels.optNone,
    ])
    .with({ kind: "coba" }, () => [labels.optMustahil])
    .with({ kind: "diri" }, () => [])
    .with({ kind: "hitung" }, (hitungStep) =>
      flatMap(range(2 ** n), (index) => [cardText(labels, spec, hitungStep, index, []), cardText(labels, spec, hitungStep, index, map(range(n), (x) => (holders(truth, index).includes(x) ? index : -1)))])
    )
    .with({ kind: "jebak" }, (jebakStep) => map(range(2 ** n), (index) => cardText(labels, spec, jebakStep, index, [])))
    .with({ kind: "pilih" }, ({ options }) => options)
    .exhaustive();
}

/** How many plaques a step shows. */
const plaqueCountOf = ({ tags }: Spec, step: Step) =>
  match(step)
    .with({ kind: "tebak" }, ({ clues }) => (clues ?? []).length)
    .with({ kind: "tuding" }, () => 3)
    .with({ kind: "coba" }, () => 1)
    .with({ kind: "diri" }, () => 0)
    .with({ kind: "hitung" }, { kind: "jebak" }, () => subsets(tags.length).length)
    .with({ kind: "pilih" }, ({ options }) => options.length)
    .exhaustive();

/** Every line the sign may show in this step. */
function signTexts(labels: Labels, spec: Spec, step: Step): string[] {
  const { tags } = spec;
  const n = tags.length;
  const hs = map(range(n), (x) => tagOf(tags, x));
  return match(step)
    .with({ kind: "tebak" }, () => [labels.signTebak, ...flatMap(hs, (h) => [fill(labels.signDiag, { h }), fill(labels.signAbar, { h })])])
    .with({ kind: "tuding" }, ({ x, far }) => [fill(labels.signTuding, { h: tagOf(tags, x, far) })])
    .with({ kind: "coba" }, (cobaStep) => map(range(n + 1), (index) => fill(labels.signCoba, { h: tagOf(tags, cobaStep.x), k: index })))
    .with({ kind: "diri" }, () => [labels.signDiri])
    .with({ kind: "hitung" }, () => [...map(hs, (h) => fill(labels.signKartu, { h })), ...map(range(n + 1), (index) => fill(labels.signSisa, { u: 2 ** n - index, n: 2 ** n }))])
    .with({ kind: "jebak" }, () => [labels.signD, labels.signX, ...map(hs, (h) => fill(labels.signKembar, { h }))])
    .with({ kind: "pilih" }, ({ sign }) => [sign])
    .exhaustive();
}

/** The most plaques any step shows at once. */
export const plaqueCount = (spec: Spec) => max(map(spec.steps, (step) => plaqueCountOf(spec, step))) ?? 3;

function dimsOf(spec: Spec, labels: Labels): Dims {
  const { tags, steps, endless } = spec;
  const hs = map(range(tags.length), (x) => tagOf(tags, x));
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
    plaque: widest(flatMap(steps, (step) => plaqueTexts(labels, spec, step)), SIZE.plaque),
    sign: widest(flatMap(steps, (step) => signTexts(labels, spec, step)), SIZE.sign),
    size: tags.length,
    plaques: count,
    cols: 1,
    endless: !!endless,
  };
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, isTall: boolean, width: number, height: number, px: number) {
  const step = (k: number, left: number): { plan: Plan; text: number } => {
    const plan = makePlan(dims, { isTall, k });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? { plan, text: (MIN_SIZE * k * ppu) / 1.5 } : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 10);
}

/** Many plaques may stand in one column or two: the arrangement with the larger text wins. */
const best = (dims: Dims, isTall: boolean, width: number, height: number, px: number) =>
  maxBy(map(dims.plaques > 4 ? [1, 2] : [1], (cols) => settle({ ...dims, cols }, isTall, width, height, px)), "text")?.plan ?? makePlan(dims, { isTall, k: 1 });

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const isCurrentlyTall = isTall(w, h);
    const plan = best(dims, isCurrentlyTall, w, h, isCurrentlyTall && w < 500 ? 12 : 14);
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit, dims };
}
