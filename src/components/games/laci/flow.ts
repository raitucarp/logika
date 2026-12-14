import * as THREE from "three";
import { ceil } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { blemishOf, gapsOf, starsFor } from "./rules";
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

/** Steps one after another, Bu Darmi's patience, the trust that mistakes cost, and how a level ends. */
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
    floatText(stage, scene.world((p ?? new THREE.Vector3()).clone().setY(1.4)), text, color);

  const lose = async (reason: string) => {
    if (state.done) return;
    state.done = true;
    sync();
    await tween.wait(1.8);
    if (d.alive()) emit({ type: "lose", reason });
  };

  const openStep = (i: number) => {
    const s = spec.steps[i];
    const fresh = s.kind === "uji";
    Object.assign(state, {
      step: i,
      item: 0,
      chain: 0,
      sent: [],
      flash: null,
      busy: false,
      timer: s.kind === "pesan" ? spec.patience : null,
      ...(fresh ? { placed: {}, cellCodes: {}, offset: 0 } : {}),
    });
    sync();
    toast(introText(labels, s), "info");
  };

  /** A mistake: Bu Darmi trusts the shop a little less, and the concept says why. */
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
    const vars = { mistakes: state.mistakes, slow: state.slow, gaps: state.gaps, extra: state.extra };
    emit({ type: "win", stars: starsFor(blemishOf(state)), note: fill(labels.winNote, vars) });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string | null, flash: Flash | null, at: THREE.Vector3 | null) => {
    Object.assign(state, { busy: true, timer: null, flash });
    if (spec.scheme === "bebas") state.gaps = gapsOf(state.placed);
    burst(stage, scene.world((at ?? new THREE.Vector3()).clone().setY(0.8)), palette.gold, 24);
    if (text) toast(text, "good");
    sync();
    const more = state.step + 1 < spec.steps.length;
    await tween.wait(more ? 1.6 : 1.1);
    if (!d.alive() || state.done) return;
    if (more) return openStep(state.step + 1);
    win();
  };

  /** A good move inside a step (a placed item, half a decode). */
  const good = (at: THREE.Vector3 | null, text: string, flash: Flash | null) => {
    state.flash = flash;
    floatAt(at, text, palette.sage);
    sync();
  };

  /** Bu Darmi's patience drains while an order waits; when it runs out the order counts as slow once. */
  const tickWait = (dt: number) => {
    if (state.timer === null) return scene.desk.setWait(null);
    scene.desk.setWait(state.timer / spec.patience);
    if (!idle() || state.timer <= 0) return;
    const before = ceil(state.timer);
    state.timer = Math.max(0, state.timer - dt);
    if (ceil(state.timer) !== before) hud();
    if (state.timer > 0) return;
    state.slow += 1;
    toast(labels.slow, "info");
    hud();
  };

  return { step, toast, hud, sync, idle, openStep, mistake, finish, good, lose, tickWait, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
