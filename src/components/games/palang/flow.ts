import * as THREE from "three";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { matrixOf, starsFor } from "./rules";
import type { Scene } from "./scene";
import { blemishOf, hudItems, type Flash, type SessionState } from "./state";
import { fill } from "./text";
import { introText, optionsFor } from "./words";
import type { Labels, Specification, Step } from "./types";
import type { ToastTone } from "../engine/types";
import { createStepSetup } from "./step-setup";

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

/** Steps one after another, Babe Sanip's trust that mistakes cost, and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const length = specification.tags.length;
  const base = () => matrixOf(specification.lists, length);
  const step = (): Step => specification.steps[state.step] ?? specification.steps[0];
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const synchronize = () => {
    state.options = optionsFor(specification, state, step());
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const floatAt = (point: THREE.Vector3, text: string, color: string) =>
    floatText(stage, scene.world(point.clone().setY(1.1)), text, color);
  const { reveal, setup } = createStepSetup({ base, state, specification, length });

  const openStep = (index: number) => {
    const step = specification.steps[index];
    Object.assign(state, {
      step: index,
      phase: "main",
      opened: [],
      tried: [],
      flash: null,
      isBusy: false,
      claim: null,
      isUnmasked: false,
    });
    setup(step);
    synchronize();
    toast(introText(labels, specification, step), "info");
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
    const note = fill(labels.winNote, { m: state.mistakes, g: state.guesses, e: state.extra });
    emit({ type: "win", stars: starsFor(blemishOf(state), specification.stars), note });
  };

  const next = async (pause: number) => {
    await tween.wait(pause);
    if (!alive() || state.isDone) return;
    if (state.step + 1 < specification.steps.length) return openStep(state.step + 1);
    win();
  };

  /** A mistake: Babe Sanip trusts the reading a little less, and the concept says why. */
  const mistake = (why: string, at: THREE.Vector3, flash: Flash | null = null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, trust: Math.max(0, state.trust - 1), flash });
    shake(stage, 0.1, 0.3);
    floatAt(at, labels.floatWrong, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.trust <= 0) void lose(fill(labels.loseTrust, { why }));
  };

  /** A good move inside a step. */
  const good = (at: THREE.Vector3, text: string, flash: Flash | null = null) => {
    state.flash = flash;
    floatAt(at, text, palette.sage);
    synchronize();
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = (text: string, at: THREE.Vector3, flash: Flash | null = null) => {
    Object.assign(state, { isBusy: true, flash });
    burst(stage, scene.world(at.clone().setY(0.6)), palette.gold, 24);
    toast(text, "good");
    synchronize();
    void next(state.step + 1 < specification.steps.length ? 2.6 : 1.6);
  };

  return { step, toast, hud, synchronize, idle, openStep, mistake, good, finish, lose, floatAt, reveal, base };
}

export type Flow = ReturnType<typeof createFlow>;
