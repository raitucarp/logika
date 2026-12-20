import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { allBeaten, diagonal, laneBeaten, openLane } from "./rules";
import type { Scene } from "./scene";
import type { Option, SessionState } from "./state";
import { answerText, playText } from "./text";
import { laneVariables } from "./sign-text";
import { counterName, fill } from "./card-text";
import type { Labels, NilaiStep, TanyaStep, SusunStep } from "./types";
import type { Answer } from "./rules";

interface WhenSusunAndValueInput {
  readonly kind: "value";
  readonly value: number;
}

interface WhenTanyaAndAnswerInput {
  readonly kind: "answer";
  readonly answer: Answer;
}

type AnswerOption = Option & { readonly kind: "answer" };

/**
 * What the player's moves do. A value plaque plays the counter-card's beat
 * in the current lane: it beats card n only when it differs from card n's
 * own beat n; a copied beat lets the card survive (Rio takes the round). An
 * answer plaque answers Rio. While flipping, a click on a beat of the
 * counter-card spends a token, and "done" declares every card beaten.
 */
export function createActions(labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { rowAt, layer, where } = scene;
  const { mistake, good, finish, idle, toast, lose } = flow;
  const mode = () => state.book.mode;

  const play = (playedValue: number, plaqueIndex: number) => {
    const { lane } = state;
    const result = playText(labels, state.book, lane, diagonal(state.book, lane), playedValue);
    const at = rowAt(lane, lane);
    if (!result.isOk) {
      state.survived = lane;
      return mistake(result.text, at, labels.floatSame);
    }
    state.counter = [...state.counter.slice(0, lane), playedValue, ...state.counter.slice(lane + 1)];
    Object.assign(state, { lane: lane + 1, survived: null });
    layer.board?.counter.bars[lane]?.hop();
    layer.board?.plaques.plaques[plaqueIndex]?.strike();
    if (state.lane < state.book.size) {
      toast(result.text, "good");
      return good(at, labels.floatOk);
    }
    finish(fill(labels.susunDone, { counter: counterName(labels, mode()) }), at);
  };

  const answer = (tanyaStep: TanyaStep, option: AnswerOption, plaqueIndex: number) => {
    const result = answerText(labels, state.book, state.counter, tanyaStep, option.answer);
    const at = where({ plaque: plaqueIndex }) ?? rowAt(-1);
    if (result.isOk) return finish(result.text, at);
    state.tried = [...state.tried, plaqueIndex];
    mistake(result.text, at);
  };

  const value = (nilaiStep: NilaiStep, playedValue: number, plaqueIndex: number) => {
    const result = playText(labels, state.book, nilaiStep.cardNumber - 1, nilaiStep.diagonalValue, playedValue);
    const at = where({ plaque: plaqueIndex }) ?? rowAt(-1);
    if (result.isOk) return finish(fill(labels.nilaiOk, { why: result.text }), at);
    state.tried = [...state.tried, plaqueIndex];
    mistake(result.text, at);
  };

  const choose = (plaqueIndex: number) => {
    const option = state.options[plaqueIndex];
    if (!idle() || !option || includes(state.tried, plaqueIndex)) return;
    layer.board?.plaques.plaques[plaqueIndex]?.strike();
    const whenSusunAndValue = ([, x]: readonly [SusunStep, WhenSusunAndValueInput]) => play(x.value, plaqueIndex);
    const whenNilaiAndValue = ([step, x]: readonly [NilaiStep, WhenSusunAndValueInput]) =>
      value(step, x.value, plaqueIndex);
    const whenTanyaAndAnswer = ([step, x]: readonly [TanyaStep, WhenTanyaAndAnswerInput]) =>
      answer(step, x, plaqueIndex);
    const whenBalikAndDone = () => done();
    match([flow.step(), option] as const)
      .with([{ kind: "susun" }, { kind: "value" }], whenSusunAndValue)
      .with([{ kind: "nilai" }, { kind: "value" }], whenNilaiAndValue)
      .with([{ kind: "tanya" }, { kind: "answer" }], whenTanyaAndAnswer)
      .with([{ kind: "balik" }, { kind: "done" }], whenBalikAndDone)
      .otherwise(constant(undefined));
  };

  const done = () => {
    const at = rowAt(-1, 0);
    if (allBeaten(state.book, state.counter))
      return finish(fill(labels.balikDone, { counter: counterName(labels, mode()) }), at);
    const index = openLane(state.book, state.counter);
    state.survived = index;
    mistake(
      fill(labels.doneEarly, laneVariables(labels, state.book, index, 0, 0)),
      rowAt(index, index),
      labels.floatSame
    );
  };

  /** Flip beat j of the counter-card (songs and sets only), spending one token. */
  const flip = (index: number) => {
    if (!idle()) return;
    if (flow.step().kind !== "balik") return toast(labels.counterIdle, "info");
    if (index < 0 || index >= state.book.size) return;
    if (state.tokens <= 0) return toast(labels.flipNone, "info");
    const wasBefore = laneBeaten(state.book, state.counter, index);
    const flippedValue = 1 - (state.counter[index] ?? 0);
    state.counter = [...state.counter.slice(0, index), flippedValue, ...state.counter.slice(index + 1)];
    state.tokens -= 1;
    state.survived = null;
    layer.board?.counter.bars[index]?.hop();
    const variables = { ...laneVariables(labels, state.book, index, 0, 0), t: state.tokens };
    const at = rowAt(-1, index);
    if (wasBefore) {
      state.wasted += 1;
      toast(fill(labels.flipWaste, variables), "bad");
      good(at, labels.floatWaste);
    } else {
      toast(fill(labels.flipGood, variables), "good");
      good(at, labels.floatOk);
    }
    if (state.tokens <= 0 && !allBeaten(state.book, state.counter)) void lose(fill(labels.loseTokens, variables));
  };

  return { choose, flip, done };
}

export type Actions = ReturnType<typeof createActions>;
