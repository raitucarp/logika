import * as THREE from "three";
import { burst, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { starsFor } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./session-types";
import { fill } from "./text";
import type { Labels, Specification } from "./types";
import type { HouseView } from "./house";
import type { ToastTone } from "../engine/types";

/** Toasts, mistakes and how a level ends (short waits so the result comes quickly). */

export interface OutcomeDependencies {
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

export function createOutcome(outcomeDependencies: OutcomeDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, refresh, alive } = outcomeDependencies;
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });

  const end = async (event: GameEvent, wait: number) => {
    state.isDone = true;
    state.selected = null;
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
    const celebrateHouse = ({ group }: HouseView, index: number) => {
      if (state.houses[index]) burst(stage, group.position.clone().setY(1.9), stage.palette.gold, 16);
    };
    scene.houses.forEach(celebrateHouse);
    const stars = starsFor(state.mistakes, state.moves, specification.targetMoves);
    void end(
      {
        type: "win",
        stars,
        note: fill(labels.winNote, { mistakes: state.mistakes, moves: state.moves, par: specification.targetMoves }),
      },
      0.9
    );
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
