import * as THREE from "three";
import { reduce } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { addSurd, parseSurd, showSurd } from "./surd";
import { blemishOf, starsFor, withSet } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type Flash, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Labels, RopeStep, Spec, Step } from "./types";

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

/** Steps one after another, the flood seasons' days, the patience that mistakes cost, and how a level ends. */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, refresh, alive } = deps;
  const { palette } = stage;
  const step = (): Step => spec.steps[state.step] ?? spec.steps[0];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const sync = () => {
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  /** The top of a post (or the middle of the walkway) in world space, for effects. */
  const atPost = (id: string | null) => {
    const post = id ? scene.postOf(id) : null;
    const top = (scene.layer.plan?.yTop ?? 3) * 0.6;
    return scene.world(post ? post.group.position.clone().setY(top) : new THREE.Vector3(0, top, 0));
  };

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    sync();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  /** A flood season: each day the water stands at its height and leaves a stain. */
  const season = async (ropeStep: RopeStep) => {
    const { days, basin, limit, endless } = ropeStep;
    state.isBusy = true;
    await reduce(
      days,
      (chain, day, index) =>
        chain.then(async () => {
          if (!alive() || state.isDone) return;
          state.levels = { ...state.levels, [basin]: parseSurd(day) };
          state.stains = [...state.stains, parseSurd(day)];
          toast(fill(labels.dayToast, { n: index + 1, v: showSurd(parseSurd(day)) }), "info");
          sync();
          await tween.wait(1.3);
        }),
      Promise.resolve()
    );
    if (!alive() || state.isDone) return;
    state.isBusy = false;
    const more = match(limit)
      .when(() => limit, () => `${labels.dayLimit} `)
      .when(() => endless, () => `${labels.dayEndless} `)
      .otherwise(() => "");
    toast(`${more}${introText(labels, spec, ropeStep)}`, "info");
    sync();
  };

  const openStep = (index: number) => {
    const step = spec.steps[index];
    const levels = withSet(state.levels, step.set);
    const sum = step.kind === "sum" ? { [step.c]: addSurd(levels[step.a], levels[step.b]) } : {};
    Object.assign(state, { step: index, levels: { ...levels, ...sum }, zoom: 0, phase: "pick", rope: null, stains: [], flash: null, moves: 0, isBusy: false });
    sync();
    if (step.kind === "rope") return void season(step);
    toast(introText(labels, spec, step), "info");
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
    state.isDone = true;
    sync();
    const stars = starsFor(blemishOf(state));
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, spills: state.spills, wasted: state.wasted }) });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string, flash: Flash | null, post: string | null) => {
    const pause = Math.min(6, Math.max(2.4, 1 + text.length * 0.045));
    Object.assign(state, { isBusy: true, flash });
    burst(stage, atPost(post), palette.gold, 26);
    floatText(stage, atPost(post), labels.floatOk, palette.sage);
    toast(text, "good");
    sync();
    const hasMore = state.step + 1 < spec.steps.length;
    await tween.wait(hasMore ? pause : 1.4);
    if (!alive() || state.isDone) return;
    if (hasMore) return openStep(state.step + 1);
    win();
  };

  return { step, toast, hud, sync, idle, openStep, mistake, finish, lose, atPost };
}

export type Flow = ReturnType<typeof createFlow>;
