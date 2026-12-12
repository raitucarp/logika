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

export function createOutcome(d: OutcomeDeps) {
  const { stage, tween, spec, labels, scene, state } = d;
  const toast = (text: string, tone: "good" | "bad" | "info") => d.emit({ type: "toast", text, tone });

  const end = async (event: GameEvent, wait: number) => {
    state.done = true;
    state.sel = null;
    d.refresh();
    await tween.wait(wait);
    if (d.alive()) d.emit(event);
  };

  const lose = (reason: string, wait = 0.8) => {
    if (state.done) return;
    shake(stage, 0.12, 0.35);
    void end({ type: "lose", reason }, wait);
  };

  const win = () => {
    if (state.done) return;
    scene.houses.forEach((h, i) => {
      if (state.houses[i]) burst(stage, h.group.position.clone().setY(1.9), stage.palette.gold, 16);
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
    d.refresh();
    if (state.chances <= 0) lose(fill(labels.loseChances, { why }), 1.1);
  };

  const cheer = (at: THREE.Vector3, color = stage.palette.sage) => burst(stage, at.clone().setY(at.y + 1.2), color, 14);

  return { toast, lose, win, penalize, cheer };
}

export type Outcome = ReturnType<typeof createOutcome>;
