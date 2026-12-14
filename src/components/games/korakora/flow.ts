import * as THREE from "three";
import { fromPairs } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { blemishOf, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type Flash, type SessionState } from "./state";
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
    floatText(stage, scene.world((p ?? new THREE.Vector3()).clone().setY(1.3)), text, color);

  const lose = async (reason: string) => {
    if (state.done) return;
    state.done = true;
    sync();
    await tween.wait(1.8);
    if (d.alive()) emit({ type: "lose", reason });
  };

  const openStep = (i: number) => {
    const s = spec.steps[i];
    Object.assign(state, { step: i, selected: null, bump: null, flash: null, tried: [], ask: 0, links: [], moves: 0, busy: false, offset: 0 });
    if (s.kind === "plan") state.moor = { ...state.moor, [s.side]: fromPairs(s.preset ?? []) };
    if (s.kind === "plan" || s.kind === "rule") state.lost = { ...state.lost, [s.side]: [] };
    if (s.kind === "rule") state.moor = { ...state.moor, [s.side]: {} };
    if (s.kind === "chain") state.links = [{ isle: "a", id: s.asks[0] }];
    if (s.kind === "chain") state.flash = { a: [s.asks[0]], b: [], tone: "good" };
    sync();
    toast(introText(labels, spec, s), "info");
  };

  /** A mistake: Nona Ade's patience drops, and the concept says why. */
  const mistake = (why: string, flash: Flash | null, at: THREE.Vector3 | null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, trust: Math.max(0, state.trust - 1), flash });
    shake(stage, 0.1, 0.3);
    floatAt(at, labels.floatWrong, palette.soga);
    toast(why, "bad");
    sync();
    if (state.trust <= 0) void lose(fill(labels.loseTrust, { why }));
  };

  const win = () => {
    state.done = true;
    sync();
    const wasted = Math.max(0, state.wasted - (spec.slack ?? 0));
    const stars = starsFor(blemishOf({ mistakes: state.mistakes, wasted }));
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, wasted }) });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string | null, flash: Flash | null, at: THREE.Vector3 | null, pause = 1.8) => {
    Object.assign(state, { busy: true, flash, selected: null });
    burst(stage, scene.world((at ?? new THREE.Vector3()).clone().setY(0.8)), palette.gold, 26);
    if (text) toast(text, "good");
    sync();
    const more = state.step + 1 < spec.steps.length;
    await tween.wait(more ? pause : 1.2);
    if (!d.alive() || state.done) return;
    if (more) return openStep(state.step + 1);
    win();
  };

  /** A good move inside a step. */
  const good = (at: THREE.Vector3 | null, text: string, flash: Flash | null) => {
    state.flash = flash;
    floatAt(at, text, palette.sage);
    sync();
  };

  return { step, toast, hud, sync, idle, openStep, mistake, finish, good, lose, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
