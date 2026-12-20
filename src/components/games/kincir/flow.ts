import * as THREE from "three";
import { burst, floatText, shake } from "../engine";
import { match } from "ts-pattern";
import { buildParent, compareParent, probeParent, starsFor } from "./rules";
import { hudItems } from "./state";
import { fill } from "./text";
import { createView } from "./view";
import type { Round } from "./types";
import { constant } from "lodash-es";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow-dependencies";

export const parentOf = (round: Round) =>
  match(round)
    .with({ kind: "build" }, buildParent)
    .with({ kind: "probe" }, probeParent)
    .with({ kind: "compare" }, compareParent)
    .exhaustive();

/**
 * The level as a row of order cards. The flow owns Acil Galuh's patience,
 * the steps and their par, the HUD (re-sent after every change), the board
 * refresh, and how a card and the level end; the card actions live in
 * build.ts and probe.ts.
 */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, alive } = dependencies;
  const { palette } = stage;
  const round = () => specification.rounds[state.round] ?? specification.rounds[0];
  const view = createView(scene, labels, state, round);
  // Hover notes wait while the last action's feedback is still worth reading (the shell shows one toast at a time).
  const quiet = { until: 0 };
  const toast = (text: string, tone: ToastTone) => {
    quiet.until =
      Date.now() + match(tone).with("bad", constant(4500)).with("good", constant(3000)).otherwise(constant(1800));
    emit({ type: "toast", text, tone });
  };
  const note = (text: string) => Date.now() >= quiet.until && emit({ type: "toast", text, tone: "info" });
  const changed = () => {
    emit({ type: "hud", items: hudItems(specification, state, labels) });
    view.synchronize();
  };
  const idle = () => !state.isBusy && !state.isDone;
  /** A point above a piece of the site, in world space (for bursts and floating text). */
  const above = (node: THREE.Object3D, y: number) => node.localToWorld(new THREE.Vector3(0, y, 0));

  const lose = (reason: string) => {
    if (state.isDone) return;
    Object.assign(state, { isDone: true, isBusy: true });
    changed();
    const reportLoss = () => alive() && emit({ type: "lose", reason });
    void tween.wait(1.1).then(reportLoss);
  };

  /** A mistake explained by the concept: costs a little of Acil Galuh's patience. */
  const penalize = (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, patience: state.patience - 1 });
    shake(stage, 0.1, 0.3);
    floatText(stage, above(scene.panel.group, scene.plan.panel.height + 0.8), labels.floatWrong, palette.soga);
    toast(why, "bad");
    changed();
    if (state.patience <= 0) lose(fill(labels.losePatience, { why }));
  };

  /** Puts a card on the board: its bins, baskets or sealed mills, and Utuh's chutes if any. */
  const openRound = (index: number) => {
    const round = specification.rounds[index];
    Object.assign(state, {
      round: index,
      layout: round.kind === "build" ? (round.start ?? []) : [],
      chosen: null,
      tested: [],
      steps: 0,
      targetSteps: parentOf(round),
      isBusy: false,
    });
    scene.setRound(round);
    toast(fill(labels.cardIntro, { title: round.title, n: index + 1, total: specification.rounds.length }), "info");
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
    const stars = starsFor(state.mistakes, state.over, specification.slack);
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, over: state.over }) });
  };

  /** The card is done: praise, a short pause, then the next card or the win. */
  const finishRound = (text: string) => {
    if (state.isDone) return;
    Object.assign(state, {
      isBusy: true,
      chosen: null,
      over: state.over + Math.max(0, state.steps - state.targetSteps),
    });
    burst(stage, above(scene.panel.group, scene.plan.panel.height), palette.gold, 26);
    floatText(stage, above(scene.panel.group, scene.plan.panel.height + 0.8), labels.floatDone, palette.sage);
    toast(text, "good");
    changed();
    const advanceRound = () => {
      if (!alive() || state.isDone) return;
      if (state.round + 1 >= specification.rounds.length) return win();
      scene.emptyBaskets();
      openRound(state.round + 1);
    };
    void tween.wait(1.6).then(advanceRound);
  };

  return {
    stage,
    tween,
    spec: specification,
    labels,
    scene,
    state,
    alive,
    round,
    toast,
    note,
    changed,
    idle,
    above,
    lose,
    penalize,
    openRound,
    resume,
    finishRound,
    view,
  };
}

export type Flow = ReturnType<typeof createFlow>;
