import * as THREE from "three";
import { reduce } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { addSurd, parseSurd, showSurd } from "./surd";
import { blemishOf, starsFor, withSet } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type Flash, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Labels, RopeStep, Spec, Step } from "./types";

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

/** Steps one after another, the flood seasons' days, the patience that mistakes cost, and how a level ends. */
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
  /** The top of a post (or the middle of the walkway) in world space, for effects. */
  const atPost = (id: string | null) => {
    const post = id ? scene.postOf(id) : null;
    const top = (scene.layer.plan?.yTop ?? 3) * 0.6;
    return scene.world(post ? post.group.position.clone().setY(top) : new THREE.Vector3(0, top, 0));
  };

  const lose = async (reason: string) => {
    if (state.done) return;
    state.done = true;
    sync();
    await tween.wait(1.8);
    if (d.alive()) emit({ type: "lose", reason });
  };

  /** A flood season: each day the water stands at its height and leaves a stain. */
  const season = async (s: RopeStep) => {
    state.busy = true;
    await reduce(
      s.days,
      (chain, day, i) =>
        chain.then(async () => {
          if (!d.alive() || state.done) return;
          state.levels = { ...state.levels, [s.basin]: parseSurd(day) };
          state.stains = [...state.stains, parseSurd(day)];
          toast(fill(labels.dayToast, { n: i + 1, v: showSurd(parseSurd(day)) }), "info");
          sync();
          await tween.wait(1.3);
        }),
      Promise.resolve()
    );
    if (!d.alive() || state.done) return;
    state.busy = false;
    const more = s.limit ? `${labels.dayLimit} ` : s.endless ? `${labels.dayEndless} ` : "";
    toast(`${more}${introText(labels, spec, s)}`, "info");
    sync();
  };

  const openStep = (i: number) => {
    const s = spec.steps[i];
    const levels = withSet(state.levels, s.set);
    const sum = s.kind === "sum" ? { [s.c]: addSurd(levels[s.a], levels[s.b]) } : {};
    Object.assign(state, { step: i, levels: { ...levels, ...sum }, zoom: 0, phase: "pick", rope: null, stains: [], flash: null, moves: 0, busy: false });
    sync();
    if (s.kind === "rope") return void season(s);
    toast(introText(labels, spec, s), "info");
  };

  /** A mistake: Nenek Hadija's patience drops, and the concept says why. */
  const mistake = (why: string, flash: Flash | null, post: string | null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, trust: Math.max(0, state.trust - 1), flash });
    shake(stage, 0.1, 0.3);
    floatText(stage, atPost(post), labels.floatWrong, palette.soga);
    toast(why, "bad");
    sync();
    if (state.trust <= 0) void lose(fill(labels.loseTrust, { why }));
  };

  const win = () => {
    state.done = true;
    sync();
    const stars = starsFor(blemishOf(state));
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, spills: state.spills, wasted: state.wasted }) });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string, flash: Flash | null, post: string | null) => {
    const pause = Math.min(6, Math.max(2.4, 1 + text.length * 0.045));
    Object.assign(state, { busy: true, flash });
    burst(stage, atPost(post), palette.gold, 26);
    floatText(stage, atPost(post), labels.floatOk, palette.sage);
    toast(text, "good");
    sync();
    const more = state.step + 1 < spec.steps.length;
    await tween.wait(more ? pause : 1.4);
    if (!d.alive() || state.done) return;
    if (more) return openStep(state.step + 1);
    win();
  };

  return { step, toast, hud, sync, idle, openStep, mistake, finish, lose, atPost };
}

export type Flow = ReturnType<typeof createFlow>;
