import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText, shake } from "../engine";
import { answersFor, choiceValues, diagonal, insertCard, positionOf, starsFor } from "./rules";
import { blemishOf, emptyCounter, hudItems, type Option } from "./state";
import { introText } from "./sign-text";
import { fill } from "./card-text";
import type { Step, TambahStep, NilaiStep, TanyaStep } from "./types";
import type { Answer } from "./rules";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow-dependencies";

const createValueOption = (choiceValue: number): Option => ({ kind: "value", value: choiceValue });
const createAnswerOption = (answer: Answer): Option => ({ kind: "answer", answer });
const whenBalik = (): Option[] => [{ kind: "done" }];
const whenTambah = (): Option[] => [];

/** Steps one after another, Oma Tine's patience that mistakes cost, Rio's insertions, and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const step = (): Step => specification.steps[state.step] ?? specification.steps[0];
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const synchronize = () => {
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const floatAt = (point: THREE.Vector3, text: string, color: string) =>
    floatText(stage, scene.world(point.clone().setY(1.2)), text, color);

  /** The plaques of a step: values for the lane, answers to Rio, or "done" while flipping. */
  const optionsFor = (step: Step): Option[] => {
    const { book, counter, lane } = state;
    const whenSusun = () =>
      lane < book.size ? map(choiceValues(book, diagonal(book, lane), positionOf(book, lane)), createValueOption) : [];
    const whenNilai = (nilaiStep: NilaiStep) =>
      map(choiceValues(book, nilaiStep.diagonalValue, nilaiStep.cardNumber), createValueOption);
    const whenTanya = (tanyaStep: TanyaStep) =>
      map(answersFor(book, counter, tanyaStep.cardNumber, !!tanyaStep.bluff), createAnswerOption);
    return match(step)
      .with({ kind: "susun" }, whenSusun)
      .with({ kind: "nilai" }, whenNilai)
      .with({ kind: "tanya" }, whenTanya)
      .with({ kind: "balik" }, whenBalik)
      .with({ kind: "tambah" }, whenTambah)
      .exhaustive();
  };

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  const win = () => {
    state.isDone = true;
    synchronize();
    const note = fill(labels.winNote, { mistakes: state.mistakes, wasted: state.wasted });
    emit({ type: "win", stars: starsFor(blemishOf(state), specification.stars), note });
  };

  const next = async (pause: number) => {
    await tween.wait(pause);
    if (!alive() || state.isDone) return;
    if (state.step + 1 < specification.steps.length) return openStep(state.step + 1);
    win();
  };

  /** Rio slips the finished counter-card into his book; the cards below move down and the duel starts again. */
  const insert = async ({ at }: TambahStep) => {
    state.isBusy = true;
    await tween.wait(2);
    if (!alive() || state.isDone) return;
    const row = Math.max(0, at - 1);
    Object.assign(state, {
      book: insertCard(state.book, state.counter, at),
      fresh: row,
      counter: emptyCounter(state.book),
    });
    burst(stage, scene.world(scene.rowAt(row, 0)), palette.gold, 28);
    toast(fill(labels.tambahDone, { at }), "info");
    synchronize();
    void next(2.4);
  };

  function openStep(index: number) {
    const step = specification.steps[index];
    const book = step.book ?? state.book;
    Object.assign(state, {
      step: index,
      book,
      lane: 0,
      survived: null,
      tried: [],
      flash: null,
      isBusy: false,
      ...(step.book ? { counter: emptyCounter(book), fresh: null } : {}),
      ...(step.kind === "susun" ? { counter: emptyCounter(book) } : {}),
      ...(step.kind === "balik" ? { counter: [...step.from], tokens: step.tokens } : {}),
    });
    state.options = optionsFor(step);
    synchronize();
    toast(introText(labels, book, step), "info");
    if (step.kind === "tambah") void insert(step);
  }

  /** A mistake: Oma Tine's patience shrinks, and the concept says why. */
  const mistake = (why: string, at: THREE.Vector3, word = labels.floatWrong) => {
    Object.assign(state, { mistakes: state.mistakes + 1, patience: Math.max(0, state.patience - 1) });
    shake(stage, 0.1, 0.3);
    floatAt(at, word, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.patience <= 0) void lose(fill(labels.losePatience, { why }));
  };

  /** A good move inside a step (a lane won, a beat flipped). */
  const good = (at: THREE.Vector3, text: string) => {
    floatAt(at, text, palette.sage);
    state.options = optionsFor(step());
    synchronize();
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = (text: string, at: THREE.Vector3) => {
    Object.assign(state, { isBusy: true, options: [] });
    burst(stage, scene.world(at.clone().setY(0.6)), palette.gold, 24);
    toast(text, "good");
    synchronize();
    void next(state.step + 1 < specification.steps.length ? 2.4 : 1.4);
  };

  return { step, toast, hud, sync: synchronize, idle, openStep, mistake, good, finish, lose, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
