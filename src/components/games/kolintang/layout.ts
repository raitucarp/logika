import { compact, flatMap, map, max, range, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage } from "../engine";
import { booksByStep, cantorCounter } from "./course";
import { applyView, isTall, viewFor } from "./frame";
import { makePlan, MIN_SIZE, SIZE, type Dims, type Plan } from "./plan";
import { answersFor, choiceValues, diag, posOf } from "./rules";
import { measure } from "./sprites";
import { answerLabel, cardName, cellText, counterName, fill, laneVars, optionText } from "./text";
import type { Book, Labels, Spec, Step } from "./types";

/**
 * Picks the arrangement for the canvas (plaques beside the array on wide
 * canvases, below it on tall ones) and grows the text scale until the
 * smallest in-world text reaches 14 CSS px (12 on phones). Call `fit()`
 * every frame; it only acts when the canvas size changes.
 */

const widest = (texts: string[], size: number) => max(map(uniq(texts), (text) => measure(text, size))) ?? 0;

const lanes = ({ size }: Book) => range(size);

/** Every text a plaque may carry in this step. */
function plaqueTexts(labels: Labels, book: Book, step: Step): string[] {
  const counter = cantorCounter(book);
  return match(step)
    .with({ kind: "susun" }, () =>
      flatMap(lanes(book), (lane) => map(choiceValues(book, diag(book, lane), posOf(book, lane)), (choiceValue) => optionText(labels, book, { kind: "value", v: choiceValue }, posOf(book, lane))))
    )
    .with({ kind: "nilai" }, (nilaiStep) => map(choiceValues(book, nilaiStep.d, nilaiStep.k), (choiceValue) => optionText(labels, book, { kind: "value", v: choiceValue }, posOf(book, nilaiStep.k - 1))))
    .with({ kind: "tanya" }, (tanyaStep) => map(answersFor(book, counter, tanyaStep.k, !!tanyaStep.bluff), (answer) => answerLabel(labels, book.mode, answer)))
    .with({ kind: "balik" }, () => [labels.optDone])
    .with({ kind: "tambah" }, () => [])
    .exhaustive();
}

/** Every line the sign may show in this step. */
function signTexts(labels: Labels, book: Book, step: Step): string[] {
  const { mode } = book;
  const counter = counterName(labels, mode);
  return match(step)
    .with({ kind: "susun" }, () => [labels.signWait, ...map(lanes(book), (lane) => fill(labels.signSusun, laneVars(labels, book, lane, 0, 0)))])
    .with({ kind: "balik" }, ({ tokens }) => [fill(labels.signBalik, { counter, t: tokens })])
    .with({ kind: "tanya" }, ({ k }) => [fill(labels.signTanya, laneVars(labels, book, k - 1, 0, 0))])
    .with({ kind: "nilai" }, ({ k }) => [fill(labels.signNilai, laneVars(labels, book, k - 1, 0, 0))])
    .with({ kind: "tambah" }, () => [labels.signTambah])
    .exhaustive();
}

function dimsOf(spec: Spec, labels: Labels): Dims {
  const { steps } = spec;
  const books = booksByStep(spec);
  const all = [spec.book, ...books];
  const cards = flatMap(all, (book) => map(lanes(book), (lane) => cardName(labels, book.mode, lane + 1)));
  const names = [
    ...flatMap(cards, (name) => [name, fill(labels.nameBeaten, { name }), fill(labels.nameSame, { name })]),
    ...flatMap(all, ({ mode }) => [counterName(labels, mode), labels.modes[mode].corner]),
  ];
  const bluffs = compact(map(steps, (step, index) => (step.kind === "tanya" && step.bluff ? fill(labels.bluffName, { card: cardName(labels, books[index].mode, step.k) }) : null)));
  const cells = flatMap(all, (book) => [
    ...flatMap(book.cards, (card) => map(card, (v, index) => cellText(labels, book.mode, v, posOf(book, index)))),
    ...map(cantorCounter(book), (v, index) => cellText(labels, book.mode, v ?? 0, posOf(book, index))),
  ]);
  return {
    name: widest([...names, ...bluffs, labels.dotsDown], SIZE.name),
    cell: widest([...cells, labels.unknownCell, labels.backCell], SIZE.cell),
    head: widest(flatMap(all, (book) => map(lanes(book), (lane) => String(posOf(book, lane)))), SIZE.head),
    plaque: widest(flatMap(steps, (step, index) => plaqueTexts(labels, books[index], step)), SIZE.plaque),
    sign: widest(flatMap(steps, (step, index) => signTexts(labels, books[index], step)), SIZE.sign),
    size: max(map(all, "size")) ?? 4,
    plaques: plaqueCount(spec, labels),
  };
}

/** The most plaques any step shows at once. */
export function plaqueCount(spec: Spec, labels: Labels) {
  const books = booksByStep(spec);
  return max(map(spec.steps, (step, index) => plaqueTexts(labels, books[index], step).length / (step.kind === "susun" ? books[index].size : 1))) ?? 3;
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, isTall: boolean, width: number, height: number, px: number) {
  const step = (k: number, left: number): Plan => {
    const plan = makePlan(dims, { isTall, k });
    const ppu = viewFor(plan.box, width, height).ppu;
    const need = (px * 1.5) / (MIN_SIZE * ppu);
    return left <= 0 || need <= k ? plan : step(Math.max(k, need * 1.04), left - 1);
  };
  return step(1, 10);
}

export function createLayout(stage: IsoStage, spec: Spec, labels: Labels, place: (plan: Plan) => void) {
  const seen = { w: 0, h: 0 };
  const dims = dimsOf(spec, labels);
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = stage.canvas;
    if (w <= 0 || h <= 0 || (Math.abs(w - seen.w) < 1 && Math.abs(h - seen.h) < 1)) return;
    Object.assign(seen, { w, h });
    const isCurrentlyTall = isTall(w, h);
    const plan = settle(dims, isCurrentlyTall, w, h, isCurrentlyTall && w < 500 ? 12 : 14);
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
