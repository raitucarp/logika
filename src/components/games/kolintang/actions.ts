import { includes } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { allBeaten, diag, laneBeaten, openLane } from "./rules";
import type { Scene } from "./scene";
import type { Option, SessionState } from "./state";
import { answerText, counterName, fill, laneVars, playText } from "./text";
import type { Labels, NilaiStep, TanyaStep } from "./types";

/**
 * What the player's moves do. A value plaque plays the counter-card's beat
 * in the current lane: it beats card n only when it differs from card n's
 * own beat n; a copied beat lets the card survive (Rio takes the round). An
 * answer plaque answers Rio. While flipping, a click on a beat of the
 * counter-card spends a token, and "done" declares every card beaten.
 */
export function createActions(labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { mistake, good, finish, idle, toast } = flow;
  const mode = () => state.book.mode;

  const play = (v: number, m: number) => {
    const i = state.lane;
    const r = playText(labels, state.book, i, diag(state.book, i), v);
    const at = scene.rowAt(i, i);
    if (!r.ok) {
      state.survived = i;
      return mistake(r.text, at, labels.floatSame);
    }
    state.counter = [...state.counter.slice(0, i), v, ...state.counter.slice(i + 1)];
    Object.assign(state, { lane: i + 1, survived: null });
    scene.layer.board?.counter.bars[i]?.hop();
    scene.layer.board?.plaques.plaques[m]?.strike();
    if (state.lane < state.book.size) {
      toast(r.text, "good");
      return good(at, labels.floatOk);
    }
    finish(fill(labels.susunDone, { counter: counterName(labels, mode()) }), at);
  };

  const answer = (s: TanyaStep, o: Option & { kind: "answer" }, m: number) => {
    const r = answerText(labels, state.book, state.counter, s, o.a);
    const at = scene.where({ plaque: m }) ?? scene.rowAt(-1);
    if (r.ok) return finish(r.text, at);
    state.tried = [...state.tried, m];
    mistake(r.text, at);
  };

  const value = (s: NilaiStep, v: number, m: number) => {
    const r = playText(labels, state.book, s.k - 1, s.d, v);
    const at = scene.where({ plaque: m }) ?? scene.rowAt(-1);
    if (r.ok) return finish(fill(labels.nilaiOk, { why: r.text }), at);
    state.tried = [...state.tried, m];
    mistake(r.text, at);
  };

  const choose = (m: number) => {
    const o = state.options[m];
    if (!idle() || !o || includes(state.tried, m)) return;
    scene.layer.board?.plaques.plaques[m]?.strike();
    match([flow.step(), o] as const)
      .with([{ kind: "susun" }, { kind: "value" }], ([, x]) => play(x.v, m))
      .with([{ kind: "nilai" }, { kind: "value" }], ([s, x]) => value(s, x.v, m))
      .with([{ kind: "tanya" }, { kind: "answer" }], ([s, x]) => answer(s, x, m))
      .with([{ kind: "balik" }, { kind: "done" }], () => done())
      .otherwise(() => undefined);
  };

  const done = () => {
    const at = scene.rowAt(-1, 0);
    if (allBeaten(state.book, state.counter)) return finish(fill(labels.balikDone, { counter: counterName(labels, mode()) }), at);
    const i = openLane(state.book, state.counter);
    state.survived = i;
    mistake(fill(labels.doneEarly, laneVars(labels, state.book, i, 0, 0)), scene.rowAt(i, i), labels.floatSame);
  };

  /** Flip beat j of the counter-card (songs and sets only), spending one token. */
  const flip = (j: number) => {
    if (!idle()) return;
    if (flow.step().kind !== "balik") return toast(labels.counterIdle, "info");
    if (j < 0 || j >= state.book.size) return;
    if (state.tokens <= 0) return toast(labels.flipNone, "info");
    const before = laneBeaten(state.book, state.counter, j);
    const v = 1 - (state.counter[j] ?? 0);
    state.counter = [...state.counter.slice(0, j), v, ...state.counter.slice(j + 1)];
    state.tokens -= 1;
    state.survived = null;
    scene.layer.board?.counter.bars[j]?.hop();
    const vars = { ...laneVars(labels, state.book, j, 0, 0), t: state.tokens };
    const at = scene.rowAt(-1, j);
    if (before) {
      state.wasted += 1;
      toast(fill(labels.flipWaste, vars), "bad");
      good(at, labels.floatWaste);
    } else {
      toast(fill(labels.flipGood, vars), "good");
      good(at, labels.floatOk);
    }
    if (state.tokens <= 0 && !allBeaten(state.book, state.counter)) void flow.lose(fill(labels.loseTokens, vars));
  };

  return { choose, flip, done };
}

export type Actions = ReturnType<typeof createActions>;
