import * as THREE from "three";
import { includes } from "lodash-es";
import { burst, shake } from "../engine";
import { floatWord } from "./fx";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { blemishOf, COUNT_IN, starsFor } from "./rules";
import type { Expanded, TimbangRound } from "./rounds";
import type { Scene } from "./scene";
import { hudItems, resetVolley, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Toaster } from "./toaster";
import type { Labels, Spec } from "./types";
import { createVolley } from "./volley";

export interface FlowDeps {
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  ex: Expanded;
  scene: Scene;
  state: SessionState;
  toaster: Toaster;
  emit: (e: GameEvent) => void;
  refresh: () => void;
  alive: () => boolean;
}

/**
 * Rounds one after another (volleys, see `volley.ts`, and judgements),
 * the carbide that every mistake burns, the tempo switch, and how a level
 * ends: lost when the carbide runs out, won after the last round with stars
 * from the blemishes.
 */
export function createFlow(d: FlowDeps) {
  const { stage, tween, spec, labels, ex, scene, state, toaster, emit } = d;
  const { palette } = stage;
  const round = () => ex.rounds[state.round] ?? ex.rounds[0];
  const hud = () => emit({ type: "hud", items: hudItems(spec, ex.rounds.length, state, labels) });
  const sync = () => {
    hud();
    d.refresh();
  };
  const boardTop = () => {
    const p = scene.layer.plan;
    return scene.world(p ? new THREE.Vector3(p.boardX, p.boardH + 0.3, p.boardZ) : new THREE.Vector3());
  };

  const lose = async (why: string) => {
    if (state.phase === "selesai") return;
    state.phase = "selesai";
    sync();
    await tween.wait(1.8);
    if (d.alive()) emit({ type: "lose", reason: fill(labels.loseKarbit, { why }) });
  };

  /** A mistake burns one carbide and says why. */
  const spend = (why: string) => {
    state.karbit = Math.max(0, state.karbit - 1);
    shake(stage, 0.1, 0.3);
    toaster.say(why, "bad");
    if (state.karbit <= 0) void lose(why);
  };

  const openRound = (i: number) => {
    const r = ex.rounds[i];
    resetVolley(state, spec.cannons);
    Object.assign(state, { round: i, struck: [], beat: -COUNT_IN, phase: r.kind === "timbang" ? "timbang" : "siap" });
    sync();
    const intro = introText(labels, r);
    if (intro) toaster.later(intro, "info");
  };

  const win = () => {
    state.phase = "selesai";
    sync();
    const note = fill(labels.winNote, { misfires: state.misfires, misses: state.misses, wrong: state.wrongJudge });
    emit({ type: "win", stars: starsFor(blemishOf(state), spec.stars), note });
  };

  const next = () => (state.round + 1 < ex.rounds.length ? openRound(state.round + 1) : win());

  const volley = createVolley(d, { sync, spend, next });

  /** A plank in a judgement: a wrong answer is greyed out and explained; the right one moves on. */
  const choose = async (k: number) => {
    if (state.phase !== "timbang") return;
    const option = (round() as TimbangRound).step.options[k];
    if (!option || includes(state.struck, k)) return;
    if (!option.correct) {
      Object.assign(state, { wrongJudge: state.wrongJudge + 1, struck: [...state.struck, k] });
      spend(option.why);
      return sync();
    }
    state.phase = "jeda";
    toaster.say(option.why, "good");
    burst(stage, boardTop(), palette.gold, 24);
    floatWord(stage, boardTop(), labels.floatOk, palette.sage, scene.layer.plan?.k ?? 1);
    sync();
    await tween.wait(1.8);
    if (d.alive() && state.phase === "jeda") next();
  };

  const toggleSlow = () => {
    if (state.phase === "selesai") return;
    state.slow = !state.slow;
    toaster.say(state.slow ? labels.slowOn : labels.slowOff, "info");
    sync();
  };

  return { sync, hud, openRound, choose, toggleSlow, ...volley };
}

export type Flow = ReturnType<typeof createFlow>;
