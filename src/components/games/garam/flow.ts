import * as THREE from "three";
import { match } from "ts-pattern";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { zigPrefix } from "./order";
import { costOf, headOf, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type SessionState } from "./state";
import { fill } from "./text";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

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

/**
 * The level as a row of rounds. The flow owns Mas Hasan's patience, the
 * mistakes, undos and hints, the HUD (re-sent after every change), the
 * board refresh, and how a round and the level end; raking lives in
 * rake.ts and questions in ask.ts.
 */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, alive } = deps;
  const { palette } = stage;
  const round = () => spec.rounds[state.round] ?? spec.rounds[0];
  const view = createView(scene, spec, labels, state, round);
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
  /** A point of the site (local), in world space (for bursts and floating text). */
  const world = (local: THREE.Vector3) => scene.site.localToWorld(local.clone());
  const boardTop = () => world(new THREE.Vector3(scene.plan.boardAt.x, (scene.plan.board.h + 0.5) * scene.plan.ui, scene.plan.boardAt.z));
  const headPoint = () => scene.panPoint(headOf(state.path));

  const lose = (reason: string) => {
    if (state.isDone) return;
    Object.assign(state, { isDone: true, isBusy: true, isDrawing: false });
    changed();
    void tween.wait(1.1).then(() => alive() && emit({ type: "lose", reason }));
  };

  /** A mistake explained by the concept: costs a little of Mas Hasan's patience. */
  const penalize = (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, patience: state.patience - 1, isDrawing: false });
    shake(stage, 0.1, 0.3);
    floatText(stage, boardTop(), labels.floatWrong, palette.soga);
    toast(why, "bad");
    changed();
    if (state.patience <= 0) lose(fill(labels.losePatience, { why }));
  };

  /** Puts a round on the board; a fresh raking round wipes the tally back to ⟨0, 0⟩. */
  const openRound = (index: number) => {
    const round = spec.rounds[index];
    const path = round.kind === "rake" && round.fresh ? zigPrefix(1) : state.path;
    const lanes = round.kind === "rake" ? (round.lanes ?? null) : state.lanes;
    Object.assign(state, { round: index, path, lanes, base: path.length, hint: null, isBusy: false, isDrawing: false });
    scene.walker.place(headPoint());
    toast(fill(labels.cardIntro, { title: round.title, n: index + 1, total: spec.rounds.length }), "info");
    changed();
  };

  /** The field was rebuilt for a new canvas shape: the round in play comes back as it was. */
  const resume = () => {
    scene.walker.place(headPoint());
    changed();
  };

  const win = () => {
    state.isDone = true;
    changed();
    const stars = starsFor(costOf(state.mistakes, state.undos, state.hints), spec.slack);
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, undos: state.undos, hints: state.hints }) });
  };

  /** The round is done: praise, a short pause, then the next round or the win. */
  const finishRound = (text: string, tone: "good" | "info" = "good") => {
    if (state.isDone) return;
    Object.assign(state, { isBusy: true, isDrawing: false, hint: null });
    if (tone === "good") {
      burst(stage, boardTop(), palette.gold, 26);
      floatText(stage, boardTop(), labels.floatDone, palette.sage);
    }
    toast(text, tone);
    changed();
    void tween.wait(tone === "good" ? 1.8 : 2.6).then(() => {
      if (!alive() || state.isDone) return;
      if (state.round + 1 >= spec.rounds.length) return win();
      openRound(state.round + 1);
    });
  };

  return { stage, tween, spec, labels, scene, state, alive, round, toast, note, changed, idle, world, headPoint, lose, penalize, openRound, resume, finishRound, view };
}

export type Flow = ReturnType<typeof createFlow>;
