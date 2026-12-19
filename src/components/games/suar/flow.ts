import * as THREE from "three";
import { match } from "ts-pattern";
import { shake, floatText } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { agreed, starsFor } from "./rules";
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
 * The night as a whole: the agreed book every answer is judged by, the
 * counters behind the stars, the HUD (re-sent after every change), the
 * desk refresh, and how the night ends. Editing lives in edit.ts, the
 * boats in fleet.ts, the lamp's answers in watch.ts.
 */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, alive } = deps;
  const { palette } = stage;
  const truth = agreed(spec);
  const view = createView(scene, spec, labels, state);
  // Hover notes wait while the last action's feedback is still worth reading (the shell shows one toast at a time).
  const quiet = { until: 0 };
  const toast = (text: string, tone: "good" | "bad" | "info") => {
    quiet.until = Date.now() + match(tone)
      .with("bad", () => 5000)
      .with("good", () => 3200)
      .otherwise(() => 1800);
    emit({ type: "toast", text, tone });
  };
  const note = (text: string) => Date.now() >= quiet.until && emit({ type: "toast", text, tone: "info" });
  const changed = () => {
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    view.sync();
  };
  const idle = () => !state.isDone;
  /** A point above a piece of the site, in world space (for bursts and floating text). */
  const above = (node: THREE.Object3D, y: number) => node.localToWorld(new THREE.Vector3(0, y, 0));
  const deskTop = () => above(scene.panel.group, scene.plan.desk.h + 0.9);

  const lose = (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    changed();
    void tween.wait(1.4).then(() => alive() && emit({ type: "lose", reason }));
  };

  /** A mistake explained by the concept; `aground` when a boat ran onto the rocks. */
  const mistake = (why: string, at: THREE.Vector3, isAground: boolean) => {
    Object.assign(state, { mistakes: state.mistakes + 1, aground: state.aground + (isAground ? 1 : 0) });
    shake(stage, isAground ? 0.14 : 0.08, 0.35);
    floatText(stage, at, isAground ? labels.floatAground : labels.floatWrong, palette.soga);
    toast(why, "bad");
    changed();
    if (state.aground >= spec.hulls) lose(fill(labels.loseAground, { why }));
  };

  /** Every boat has had its answer: the night is over. */
  const checkEnd = () => {
    if (state.isDone || state.resolved < spec.boats.length) return;
    state.isDone = true;
    changed();
    const stars = starsFor(state.mistakes, state.over, spec.slack);
    void tween.wait(0.8).then(() => alive() && emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, aground: state.aground, over: state.over }) }));
  };

  return { stage, tween, spec, labels, scene, state, truth, view, alive, toast, note, changed, idle, above, deskTop, lose, mistake, checkEnd };
}

export type Flow = ReturnType<typeof createFlow>;
