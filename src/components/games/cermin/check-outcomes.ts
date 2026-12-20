import * as THREE from "three";
import { times } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { CROWN_Y } from "./cabinet";
import { starsFor } from "./edits";
import type { SceneHandles } from "./scene";
import { type SessionState } from "./state";
import { fill, nameOf } from "./text";
import type { Labels, Specification } from "./types";
import type { CabinetView } from "./cabinet";
import type { ToastTone } from "../engine/types";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: SceneHandles;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

export interface CheckOutcomesContext {
  scene: FlowDependencies["scene"];
  state: FlowDependencies["state"];
  stage: FlowDependencies["stage"];
  toast: (text: string, tone: ToastTone) => void;
  hud: () => void;
  refresh: FlowDependencies["refresh"];
  tween: FlowDependencies["tween"];
  alive: FlowDependencies["alive"];
  emit: FlowDependencies["emit"];
  labels: FlowDependencies["labels"];
  specification: FlowDependencies["specification"];
  palette: FlowDependencies["stage"]["palette"];
}

export const createCheckOutcomes = ({
  scene,
  state,
  stage,
  toast,
  hud,
  refresh,
  tween,
  alive,
  emit,
  labels,
  specification,
  palette,
}: CheckOutcomesContext) => {
  const crown = (id: string, lift = 0.3) => {
    const home: THREE.Vector3 | undefined = scene.cabinets.get(id)?.group.userData.home;
    return (home?.clone() ?? new THREE.Vector3()).setY((home?.y ?? 0) + CROWN_Y + lift);
  };

  /** A mistake costs one measure of lamp oil; the level is lost when it runs out. */
  const penalize = async (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, checksLeft: state.checksLeft - 1 });
    shake(stage, 0.1, 0.35);
    toast(why, "bad");
    hud();
    refresh();
    if (state.checksLeft > 0) return;
    state.isDone = true;
    await tween.wait(1.6);
    if (alive()) emit({ type: "lose", reason: fill(labels.loseReason, { why }) });
  };

  /** Russell's loop made visible: the mirror ring flips on and off, each flip contradicting the last. */
  const flicker = async (id: string) => {
    const ring = scene.cabinets.get(id)?.ring;
    const cabinetName = nameOf(specification, id);
    const flipMirrorRing = async (previous: Promise<void>, index: number) => {
      await previous;
      if (!alive() || !ring) return;
      ring.visible = index % 2 === 0;
      floatText(
        stage,
        crown(id, 0.9),
        fill(index % 2 === 0 ? labels.floatParadoxIn : labels.floatParadoxOut, { c: cabinetName }),
        palette.soga
      );
      await tween.wait(0.55);
    };
    await times(4).reduce(flipMirrorRing, Promise.resolve());
    refresh();
  };

  const win = async () => {
    const celebrateCabinet = (_: CabinetView, id: string) => burst(stage, crown(id), palette.gold, 16);
    scene.cabinets.forEach(celebrateCabinet);
    state.isDone = true;
    await tween.wait(1.3);
    if (!alive()) return;
    const stars = starsFor(state.mistakes, state.moves, specification.targetMoves);
    const note = fill(state.checksUsed === 1 ? labels.winNoteFirst : labels.winNote, {
      checks: state.checksUsed,
      moves: state.moves,
    });
    emit({ type: "win", stars, note });
  };

  return { crown, penalize, flicker, win };
};
