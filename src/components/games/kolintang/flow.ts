import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { answersFor, choiceValues, diag, insertCard, posOf, starsFor } from "./rules";
import type { Scene } from "./scene";
import { blemishOf, emptyCounter, hudItems, type Option, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Labels, Spec, Step, TambahStep } from "./types";

export interface FlowDeps {
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  scene: Scene;
  state: SessionState;
  emit: (e: GameEvent) => void;
  refresh: () => void;
  alive: () => boolean;
}

/** Steps one after another, Oma Tine's patience that mistakes cost, Rio's insertions, and how a level ends. */
export function createFlow(d: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit } = d;
  const { palette } = stage;
  const step = (): Step => spec.steps[state.step] ?? spec.steps[0];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const sync = () => {
    hud();
    d.refresh();
  };
  const idle = () => !state.busy && !state.done;
  const floatAt = (p: THREE.Vector3, text: string, color: string) => floatText(stage, scene.world(p.clone().setY(1.2)), text, color);

  /** The plaques of a step: values for the lane, answers to Rio, or "done" while flipping. */
  const optionsFor = (s: Step): Option[] => {
    const { book, counter, lane } = state;
    return match(s)
      .with({ kind: "susun" }, () =>
        lane < book.size ? map(choiceValues(book, diag(book, lane), posOf(book, lane)), (v): Option => ({ kind: "value", v })) : []
      )
      .with({ kind: "nilai" }, (x) => map(choiceValues(book, x.d, x.k), (v): Option => ({ kind: "value", v })))
      .with({ kind: "tanya" }, (x) => map(answersFor(book, counter, x.k, !!x.bluff), (a): Option => ({ kind: "answer", a })))
      .with({ kind: "balik" }, (): Option[] => [{ kind: "done" }])
      .with({ kind: "tambah" }, (): Option[] => [])
      .exhaustive();
  };

  const lose = async (reason: string) => {
    if (state.done) return;
    state.done = true;
    sync();
    await tween.wait(1.8);
    if (d.alive()) emit({ type: "lose", reason });
  };

  const win = () => {
    state.done = true;
    sync();
    const note = fill(labels.winNote, { mistakes: state.mistakes, wasted: state.wasted });
    emit({ type: "win", stars: starsFor(blemishOf(state), spec.stars), note });
  };

  const next = async (pause: number) => {
    await tween.wait(pause);
    if (!d.alive() || state.done) return;
    if (state.step + 1 < spec.steps.length) return openStep(state.step + 1);
    win();
  };

  /** Rio slips the finished counter-card into his book; the cards below move down and the duel starts again. */
  const insert = async (s: TambahStep) => {
    state.busy = true;
    await tween.wait(2);
    if (!d.alive() || state.done) return;
    const row = Math.max(0, s.at - 1);
    Object.assign(state, { book: insertCard(state.book, state.counter, s.at), fresh: row, counter: emptyCounter(state.book) });
    burst(stage, scene.world(scene.rowAt(row, 0)), palette.gold, 28);
    toast(fill(labels.tambahDone, { at: s.at }), "info");
    sync();
    void next(2.4);
  };

  function openStep(i: number) {
    const s = spec.steps[i];
    const book = s.book ?? state.book;
    Object.assign(state, {
      step: i,
      book,
      lane: 0,
      survived: null,
      tried: [],
      flash: null,
      busy: false,
      ...(s.book ? { counter: emptyCounter(book), fresh: null } : {}),
      ...(s.kind === "susun" ? { counter: emptyCounter(book) } : {}),
      ...(s.kind === "balik" ? { counter: [...s.from], tokens: s.tokens } : {}),
    });
    state.options = optionsFor(s);
    sync();
    toast(introText(labels, book, s), "info");
    if (s.kind === "tambah") void insert(s);
  }

  /** A mistake: Oma Tine's patience shrinks, and the concept says why. */
  const mistake = (why: string, at: THREE.Vector3, word = labels.floatWrong) => {
    Object.assign(state, { mistakes: state.mistakes + 1, patience: Math.max(0, state.patience - 1) });
    shake(stage, 0.1, 0.3);
    floatAt(at, word, palette.soga);
    toast(why, "bad");
    sync();
    if (state.patience <= 0) void lose(fill(labels.losePatience, { why }));
  };

  /** A good move inside a step (a lane won, a beat flipped). */
  const good = (at: THREE.Vector3, text: string) => {
    floatAt(at, text, palette.sage);
    state.options = optionsFor(step());
    sync();
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = (text: string, at: THREE.Vector3) => {
    Object.assign(state, { busy: true, options: [] });
    burst(stage, scene.world(at.clone().setY(0.6)), palette.gold, 24);
    toast(text, "good");
    sync();
    void next(state.step + 1 < spec.steps.length ? 2.4 : 1.4);
  };

  return { step, toast, hud, sync, idle, openStep, mistake, good, finish, lose, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
