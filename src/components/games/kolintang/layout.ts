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

const widest = (texts: string[], size: number) => max(map(uniq(texts), (t) => measure(t, size))) ?? 0;

const lanes = (book: Book) => range(book.size);

/** Every text a plaque may carry in this step. */
function plaqueTexts(labels: Labels, book: Book, step: Step): string[] {
  const counter = cantorCounter(book);
  return match(step)
    .with({ kind: "susun" }, () =>
      flatMap(lanes(book), (i) => map(choiceValues(book, diag(book, i), posOf(book, i)), (v) => optionText(labels, book, { kind: "value", v }, posOf(book, i))))
    )
    .with({ kind: "nilai" }, (s) => map(choiceValues(book, s.d, s.k), (v) => optionText(labels, book, { kind: "value", v }, posOf(book, s.k - 1))))
    .with({ kind: "tanya" }, (s) => map(answersFor(book, counter, s.k, !!s.bluff), (a) => answerLabel(labels, book.mode, a)))
    .with({ kind: "balik" }, () => [labels.optDone])
    .with({ kind: "tambah" }, () => [])
    .exhaustive();
}

/** Every line the sign may show in this step. */
function signTexts(labels: Labels, book: Book, step: Step): string[] {
  const { mode } = book;
  const counter = counterName(labels, mode);
  return match(step)
    .with({ kind: "susun" }, () => [labels.signWait, ...map(lanes(book), (i) => fill(labels.signSusun, laneVars(labels, book, i, 0, 0)))])
    .with({ kind: "balik" }, (s) => [fill(labels.signBalik, { counter, t: s.tokens })])
    .with({ kind: "tanya" }, (s) => [fill(labels.signTanya, laneVars(labels, book, s.k - 1, 0, 0))])
    .with({ kind: "nilai" }, (s) => [fill(labels.signNilai, laneVars(labels, book, s.k - 1, 0, 0))])
    .with({ kind: "tambah" }, () => [labels.signTambah])
    .exhaustive();
}

function dimsOf(spec: Spec, labels: Labels): Dims {
  const books = booksByStep(spec);
  const all = [spec.book, ...books];
  const cards = flatMap(all, (b) => map(lanes(b), (i) => cardName(labels, b.mode, i + 1)));
  const names = [
    ...flatMap(cards, (name) => [name, fill(labels.nameBeaten, { name }), fill(labels.nameSame, { name })]),
    ...flatMap(all, (b) => [counterName(labels, b.mode), labels.modes[b.mode].corner]),
  ];
  const bluffs = compact(map(spec.steps, (s, n) => (s.kind === "tanya" && s.bluff ? fill(labels.bluffName, { card: cardName(labels, books[n].mode, s.k) }) : null)));
  const cells = flatMap(all, (b) => [
    ...flatMap(b.cards, (card) => map(card, (v, j) => cellText(labels, b.mode, v, posOf(b, j)))),
    ...map(cantorCounter(b), (v, j) => cellText(labels, b.mode, v ?? 0, posOf(b, j))),
  ]);
  return {
    name: widest([...names, ...bluffs, labels.dotsDown], SIZE.name),
    cell: widest([...cells, labels.unknownCell, labels.backCell], SIZE.cell),
    head: widest(flatMap(all, (b) => map(lanes(b), (i) => String(posOf(b, i)))), SIZE.head),
    plaque: widest(flatMap(spec.steps, (s, n) => plaqueTexts(labels, books[n], s)), SIZE.plaque),
    sign: widest(flatMap(spec.steps, (s, n) => signTexts(labels, books[n], s)), SIZE.sign),
    size: max(map(all, "size")) ?? 4,
    plaques: plaqueCount(spec, labels),
  };
}

/** The most plaques any step shows at once. */
export function plaqueCount(spec: Spec, labels: Labels) {
  const books = booksByStep(spec);
  return max(map(spec.steps, (s, n) => plaqueTexts(labels, books[n], s).length / (s.kind === "susun" ? books[n].size : 1))) ?? 3;
}

/** Grows the text scale until the smallest text is `px` CSS px tall on this canvas. */
function settle(dims: Dims, tall: boolean, w: number, h: number, px: number) {
  const step = (k: number, left: number): Plan => {
    const plan = makePlan(dims, { tall, k });
    const ppu = viewFor(plan.box, w, h).ppu;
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
    const tall = isTall(w, h);
    const plan = settle(dims, tall, w, h, tall && w < 500 ? 12 : 14);
    place(plan);
    applyView(stage, viewFor(plan.box, w, h), w, h);
  };
  return { fit };
}
