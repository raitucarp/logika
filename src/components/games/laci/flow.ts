import * as THREE from "three";
import { ceil } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { blemishOf, gapsOf, starsFor } from "./rules";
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

/** Steps one after another, Bu Darmi's patience, the trust that mistakes cost, and how a level ends. */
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
    floatText(stage, scene.world((point ?? new THREE.Vector3()).clone().setY(1.4)), text, color);

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  const openStep = (index: number) => {
    const step = specification.steps[index];
    const isFresh = step.kind === "uji";
    Object.assign(state, {
      step: index,
      item: 0,
      chain: 0,
      sent: [],
      flash: null,
      isBusy: false,
      timer: step.kind === "pesan" ? specification.patience : null,
      ...(isFresh ? { placed: {}, cellCodes: {}, offset: 0 } : {}),
    });
    synchronize();
    toast(introText(labels, step), "info");
  };

  /** A mistake: Bu Darmi trusts the shop a little less, and the concept says why. */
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
    const variables = { mistakes: state.mistakes, slow: state.slow, gaps: state.gaps, extra: state.extra };
    emit({ type: "win", stars: starsFor(blemishOf(state)), note: fill(labels.winNote, variables) });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string | null, flash: Flash | null, at: THREE.Vector3 | null) => {
    Object.assign(state, { isBusy: true, timer: null, flash });
    if (specification.scheme === "bebas") state.gaps = gapsOf(state.placed);
    burst(stage, scene.world((at ?? new THREE.Vector3()).clone().setY(0.8)), palette.gold, 24);
    if (text) toast(text, "good");
    synchronize();
    const hasMore = state.step + 1 < specification.steps.length;
    await tween.wait(hasMore ? 1.6 : 1.1);
    if (!alive() || state.isDone) return;
    if (hasMore) return openStep(state.step + 1);
    win();
  };

  /** A good move inside a step (a placed item, half a decode). */
  const good = (at: THREE.Vector3 | null, text: string, flash: Flash | null) => {
    state.flash = flash;
    floatAt(at, text, palette.sage);
    synchronize();
  };

  /** Bu Darmi's patience drains while an order waits; when it runs out the order counts as slow once. */
  const tickWait = (deltaSeconds: number) => {
    if (state.timer === null) return scene.desk.setWait(null);
    scene.desk.setWait(state.timer / specification.patience);
    if (!idle() || state.timer <= 0) return;
    const before = ceil(state.timer);
    state.timer = Math.max(0, state.timer - deltaSeconds);
    if (ceil(state.timer) !== before) hud();
    if (state.timer > 0) return;
    state.slow += 1;
    toast(labels.slow, "info");
    hud();
  };

  return { step, toast, hud, synchronize, idle, openStep, mistake, finish, good, lose, tickWait, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
