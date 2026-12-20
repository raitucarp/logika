import * as THREE from "three";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { blemishOf, starsFor } from "./rules";
import type { Scene } from "./scene";
import { setupStep } from "./setup";
import { hudItems, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Labels, Specification, Step } from "./types";
import type { ToastTone } from "../engine/types";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

/** Steps one after another, the patience that mistakes cost, and how a level ends. */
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
  const floatAt = (point: THREE.Vector3 | null, text: string, color: string) =>
    floatText(stage, scene.world((point ?? new THREE.Vector3()).clone().setY(1.2)), text, color);

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  const openStep = (index: number) => {
    setupStep(specification, state, index);
    synchronize();
    toast(introText(labels, step(), state.claim), "info");
  };

  /** A mistake: Ambe Tandi's patience drops, and the idea says why. */
  const mistake = (why: string, at: THREE.Vector3 | null, flash: SessionState["flash"] = null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, trust: Math.max(0, state.trust - 1), flash });
    shake(stage, 0.1, 0.3);
    floatAt(at, labels.floatWrong, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.trust <= 0) void lose(fill(labels.loseTrust, { why }));
  };

  /** A wasted move: no patience lost, but it costs stars. */
  const waste = (why: string) => {
    state.extra += 1;
    toast(why, "info");
    synchronize();
  };

  const win = () => {
    state.isDone = true;
    synchronize();
    const extra = Math.max(0, state.extra - (specification.slack ?? 0));
    const stars = starsFor(blemishOf({ mistakes: state.mistakes, extra }));
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, extra }) });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string | null, at: THREE.Vector3 | null, pause = 2) => {
    state.extra += Math.max(0, state.cuts - state.par);
    Object.assign(state, { isBusy: true, cuts: Math.min(state.cuts, state.par) });
    burst(stage, scene.world((at ?? new THREE.Vector3()).clone().setY(0.8)), palette.gold, 26);
    if (text) toast(text, "good");
    synchronize();
    const hasMore = state.step + 1 < specification.steps.length;
    await tween.wait(hasMore ? pause : 1.4);
    if (!alive() || state.isDone) return;
    if (hasMore) return openStep(state.step + 1);
    win();
  };

  /** A good move inside a step. */
  const good = (at: THREE.Vector3 | null, text: string) => {
    floatAt(at, text, palette.sage);
    synchronize();
  };

  return { step, toast, hud, synchronize, idle, openStep, mistake, waste, finish, good, lose, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
