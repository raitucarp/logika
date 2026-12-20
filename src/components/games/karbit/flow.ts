import * as THREE from "three";
import { includes } from "lodash-es";
import { burst, shake } from "../engine";
import { floatWord } from "./smoke-effects";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { blemishOf, COUNT_IN, starsFor } from "./rules";
import type { Expanded } from "./rounds";
import type { Scene } from "./scene";
import { hudItems, resetVolley, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Toaster } from "./toaster";
import type { Labels, Specification } from "./types";
import { createVolley } from "./volley";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly expanded: Expanded;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly toaster: Toaster;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

/**
 * Rounds one after another (volleys, see `volley.ts`, and judgements),
 * the carbide that every mistake burns, the tempo switch, and how a level
 * ends: lost when the carbide runs out, won after the last round with stars
 * from the blemishes.
 */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, expanded, scene, state, toaster, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const round = () => expanded.rounds[state.round] ?? expanded.rounds[0];
  const hud = () => emit({ type: "hud", items: hudItems(specification, expanded.rounds.length, state, labels) });
  const synchronize = () => {
    hud();
    refresh();
  };
  const boardTop = () => {
    const { plan } = scene.layer;
    return scene.world(
      plan ? new THREE.Vector3(plan.boardX, plan.boardHeight + 0.3, plan.boardZ) : new THREE.Vector3()
    );
  };

  const lose = async (why: string) => {
    if (state.phase === "selesai") return;
    state.phase = "selesai";
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason: fill(labels.loseKarbit, { why }) });
  };

  /** A mistake burns one carbide and says why. */
  const spend = (why: string) => {
    state.karbit = Math.max(0, state.karbit - 1);
    shake(stage, 0.1, 0.3);
    toaster.say(why, "bad");
    if (state.karbit <= 0) void lose(why);
  };

  const openRound = (index: number) => {
    const round = expanded.rounds[index];
    resetVolley(state, specification.cannons);
    Object.assign(state, {
      round: index,
      struck: [],
      beat: -COUNT_IN,
      phase: round.kind === "timbang" ? "timbang" : "siap",
    });
    synchronize();
    const intro = introText(labels, round);
    if (intro) toaster.later(intro, "info");
  };

  const win = () => {
    state.phase = "selesai";
    synchronize();
    const note = fill(labels.winNote, { misfires: state.misfires, misses: state.misses, wrong: state.wrongJudge });
    emit({ type: "win", stars: starsFor(blemishOf(state), specification.stars), note });
  };

  const next = () => (state.round + 1 < expanded.rounds.length ? openRound(state.round + 1) : win());

  const volley = createVolley(dependencies, { synchronize, spend, next });

  /** A plank in a judgement: a wrong answer is greyed out and explained; the right one moves on. */
  const choose = async (optionIndex: number) => {
    if (state.phase !== "timbang") return;
    const judged = round();
    const option = judged.kind === "timbang" ? judged.step.options[optionIndex] : undefined;
    if (!option || includes(state.struck, optionIndex)) return;
    if (!option.correct) {
      Object.assign(state, { wrongJudge: state.wrongJudge + 1, struck: [...state.struck, optionIndex] });
      spend(option.why);
      return synchronize();
    }
    state.phase = "jeda";
    toaster.say(option.why, "good");
    burst(stage, boardTop(), palette.gold, 24);
    floatWord(stage, boardTop(), labels.floatOk, palette.sage, scene.layer.plan?.textScale ?? 1);
    synchronize();
    await tween.wait(1.8);
    if (alive() && state.phase === "jeda") next();
  };

  const toggleSlow = () => {
    if (state.phase === "selesai") return;
    state.isSlow = !state.isSlow;
    toaster.say(state.isSlow ? labels.slowOn : labels.slowOff, "info");
    synchronize();
  };

  return { sync: synchronize, hud, openRound, choose, toggleSlow, ...volley };
}

export type Flow = ReturnType<typeof createFlow>;
