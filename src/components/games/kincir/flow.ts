import * as THREE from "three";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { match } from "ts-pattern";
import { buildPar, comparePar, probePar, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type SessionState } from "./state";
import { fill } from "./text";
import { createView } from "./view";
import type { Labels, Round, Spec } from "./types";

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly alive: () => boolean;
}

export const parOf = (round: Round) =>
  match(round)
    .with({ kind: "build" }, buildPar)
    .with({ kind: "probe" }, probePar)
    .with({ kind: "compare" }, comparePar)
    .exhaustive();

/**
 * The level as a row of order cards. The flow owns Acil Galuh's patience,
 * the steps and their par, the HUD (re-sent after every change), the board
 * refresh, and how a card and the level end; the card actions live in
 * build.ts and probe.ts.
 */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, alive } = deps;
  const { palette } = stage;
  const round = () => spec.rounds[state.round] ?? spec.rounds[0];
  const view = createView(scene, labels, state, round);
  // Hover notes wait while the last action's feedback is still worth reading (the shell shows one toast at a time).
  const quiet = { until: 0 };
  const toast = (text: string, tone: "good" | "bad" | "info") => {
    quiet.until = Date.now() + match(tone)
      .with("bad", () => 4500)
      .with("good", () => 3000)
      .otherwise(() => 1800);
    emit({ type: "toast", text, tone });
  };
  const note = (text: string) => Date.now() >= quiet.until && emit({ type: "toast", text, tone: "info" });
  const changed = () => {
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    view.sync();
  };
  const idle = () => !state.isBusy && !state.isDone;
  /** A point above a piece of the site, in world space (for bursts and floating text). */
  const above = (node: THREE.Object3D, y: number) => node.localToWorld(new THREE.Vector3(0, y, 0));

  const lose = (reason: string) => {
    if (state.isDone) return;
    Object.assign(state, { isDone: true, isBusy: true });
    changed();
    void tween.wait(1.1).then(() => alive() && emit({ type: "lose", reason }));
  };

  /** A mistake explained by the concept: costs a little of Acil Galuh's patience. */
  const penalize = (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, patience: state.patience - 1 });
    shake(stage, 0.1, 0.3);
    floatText(stage, above(scene.panel.group, scene.plan.panel.h + 0.8), labels.floatWrong, palette.soga);
    toast(why, "bad");
    changed();
    if (state.patience <= 0) lose(fill(labels.losePatience, { why }));
  };

  /** Puts a card on the board: its bins, baskets or sealed mills, and Utuh's chutes if any. */
  const openRound = (index: number) => {
    const round = spec.rounds[index];
    Object.assign(state, { round: index, layout: round.kind === "build" ? (round.start ?? []) : [], chosen: null, tested: [], steps: 0, par: parOf(round), isBusy: false });
    scene.setRound(round);
    toast(fill(labels.cardIntro, { title: round.title, n: index + 1, total: spec.rounds.length }), "info");
    changed();
  };

  /** The mill was rebuilt for a new canvas shape: the card in play comes back as it was. */
  const resume = () => {
    scene.setRound(round());
    changed();
  };

  const win = () => {
    state.isDone = true;
    changed();
    const stars = starsFor(state.mistakes, state.over, spec.slack);
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, over: state.over }) });
  };

  /** The card is done: praise, a short pause, then the next card or the win. */
  const finishRound = (text: string) => {
    if (state.isDone) return;
    Object.assign(state, { isBusy: true, chosen: null, over: state.over + Math.max(0, state.steps - state.par) });
    burst(stage, above(scene.panel.group, scene.plan.panel.h), palette.gold, 26);
    floatText(stage, above(scene.panel.group, scene.plan.panel.h + 0.8), labels.floatDone, palette.sage);
    toast(text, "good");
    changed();
    void tween.wait(1.6).then(() => {
      if (!alive() || state.isDone) return;
      if (state.round + 1 >= spec.rounds.length) return win();
      scene.emptyBaskets();
      openRound(state.round + 1);
    });
  };

  return { stage, tween, spec, labels, scene, state, alive, round, toast, note, changed, idle, above, lose, penalize, openRound, resume, finishRound, view };
}

export type Flow = ReturnType<typeof createFlow>;
