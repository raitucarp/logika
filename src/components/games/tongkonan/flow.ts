import * as THREE from "three";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { blemishOf, starsFor } from "./rules";
import type { Scene } from "./scene";
import { setupStep } from "./setup";
import { hudItems, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Labels, Spec, Step } from "./types";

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

/** Steps one after another, the patience that mistakes cost, and how a level ends. */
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
  const floatAt = (p: THREE.Vector3 | null, text: string, color: string) =>
    floatText(stage, scene.world((p ?? new THREE.Vector3()).clone().setY(1.2)), text, color);

  const lose = async (reason: string) => {
    if (state.done) return;
    state.done = true;
    sync();
    await tween.wait(1.8);
    if (d.alive()) emit({ type: "lose", reason });
  };

  const openStep = (i: number) => {
    setupStep(spec, state, i);
    sync();
    toast(introText(labels, step(), state.claim), "info");
  };

  /** A mistake: Ambe Tandi's patience drops, and the idea says why. */
  const mistake = (why: string, at: THREE.Vector3 | null, flash: SessionState["flash"] = null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, trust: Math.max(0, state.trust - 1), flash });
    shake(stage, 0.1, 0.3);
    floatAt(at, labels.floatWrong, palette.soga);
    toast(why, "bad");
    sync();
    if (state.trust <= 0) void lose(fill(labels.loseTrust, { why }));
  };

  /** A wasted move: no patience lost, but it costs stars. */
  const waste = (why: string) => {
    state.extra += 1;
    toast(why, "info");
    sync();
  };

  const win = () => {
    state.done = true;
    sync();
    const extra = Math.max(0, state.extra - (spec.slack ?? 0));
    const stars = starsFor(blemishOf({ mistakes: state.mistakes, extra }));
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, extra }) });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string | null, at: THREE.Vector3 | null, pause = 2) => {
    state.extra += Math.max(0, state.cuts - state.par);
    Object.assign(state, { busy: true, cuts: Math.min(state.cuts, state.par) });
    burst(stage, scene.world((at ?? new THREE.Vector3()).clone().setY(0.8)), palette.gold, 26);
    if (text) toast(text, "good");
    sync();
    const more = state.step + 1 < spec.steps.length;
    await tween.wait(more ? pause : 1.4);
    if (!d.alive() || state.done) return;
    if (more) return openStep(state.step + 1);
    win();
  };

  /** A good move inside a step. */
  const good = (at: THREE.Vector3 | null, text: string) => {
    floatAt(at, text, palette.sage);
    sync();
  };

  return { step, toast, hud, sync, idle, openStep, mistake, waste, finish, good, lose, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
