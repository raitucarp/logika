import * as THREE from "three";
import { burst, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { starsFor } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Labels, Spec } from "./types";

/** Toasts, mistakes and how a level ends (short waits so the result comes quickly). */

export interface OutcomeDeps {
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

export function createOutcome(outcomeDeps: OutcomeDeps) {
  const { stage, tween, spec, labels, scene, state, emit, refresh, alive } = outcomeDeps;
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });

  const end = async (event: GameEvent, wait: number) => {
    state.isDone = true;
    state.sel = null;
    refresh();
    await tween.wait(wait);
    if (alive()) emit(event);
  };

  const lose = (reason: string, wait = 0.8) => {
    if (state.isDone) return;
    shake(stage, 0.12, 0.35);
    void end({ type: "lose", reason }, wait);
  };

  const win = () => {
    if (state.isDone) return;
    scene.houses.forEach(({ group }, index) => {
      if (state.houses[index]) burst(stage, group.position.clone().setY(1.9), stage.palette.gold, 16);
    });
    const stars = starsFor(state.mistakes, state.moves, spec.par);
    void end({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, moves: state.moves, par: spec.par }) }, 0.9);
  };

  /** A mistake costs one betel offering; the level is lost when they run out. */
  const penalize = (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, chances: state.chances - 1 });
    state.why.set("elder", why);
    shake(stage, 0.1, 0.3);
    toast(why, "bad");
    refresh();
    if (state.chances <= 0) lose(fill(labels.loseChances, { why }), 1.1);
  };

  const cheer = (at: THREE.Vector3, color = stage.palette.sage) => burst(stage, at.clone().setY(at.y + 1.2), color, 14);

  return { toast, lose, win, penalize, cheer };
}

export type Outcome = ReturnType<typeof createOutcome>;
