import * as THREE from "three";
import { fromPairs } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { blemishOf, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type Flash, type SessionState } from "./state";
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
    floatText(stage, scene.world((point ?? new THREE.Vector3()).clone().setY(1.3)), text, color);

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  const openStep = (index: number) => {
    const step = specification.steps[index];
    Object.assign(state, {
      step: index,
      selected: null,
      bump: null,
      flash: null,
      tried: [],
      ask: 0,
      links: [],
      moves: 0,
      isBusy: false,
      offset: 0,
    });
    if (step.kind === "plan") state.moor = { ...state.moor, [step.side]: fromPairs(step.preset ?? []) };
    if (step.kind === "plan" || step.kind === "rule") state.lost = { ...state.lost, [step.side]: [] };
    if (step.kind === "rule") state.moor = { ...state.moor, [step.side]: {} };
    if (step.kind === "chain") state.links = [{ isle: "first", id: step.asks[0] }];
    if (step.kind === "chain") state.flash = { first: [step.asks[0]], second: [], tone: "good" };
    synchronize();
    toast(introText(labels, specification, step), "info");
  };

  /** A mistake: Nona Ade's patience drops, and the concept says why. */
  const mistake = (why: string, flash: Flash | null, at: THREE.Vector3 | null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, trust: Math.max(0, state.trust - 1), flash });
    shake(stage, 0.1, 0.3);
    floatAt(at, labels.floatWrong, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.trust <= 0) void lose(fill(labels.loseTrust, { why }));
  };

  const win = () => {
    state.isDone = true;
    synchronize();
    const wasted = Math.max(0, state.wasted - (specification.slack ?? 0));
    const stars = starsFor(blemishOf({ mistakes: state.mistakes, wasted }));
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, wasted }) });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string | null, flash: Flash | null, at: THREE.Vector3 | null, pause = 1.8) => {
    Object.assign(state, { isBusy: true, flash, selected: null });
    burst(stage, scene.world((at ?? new THREE.Vector3()).clone().setY(0.8)), palette.gold, 26);
    if (text) toast(text, "good");
    synchronize();
    const hasMore = state.step + 1 < specification.steps.length;
    await tween.wait(hasMore ? pause : 1.2);
    if (!alive() || state.isDone) return;
    if (hasMore) return openStep(state.step + 1);
    win();
  };

  /** A good move inside a step. */
  const good = (at: THREE.Vector3 | null, text: string, flash: Flash | null) => {
    state.flash = flash;
    floatAt(at, text, palette.sage);
    synchronize();
  };

  return { step, toast, hud, synchronize, idle, openStep, mistake, finish, good, lose, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
