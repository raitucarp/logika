import * as THREE from "three";
import { burst, EASE, floatText, makeRisoMaterial, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { starsFor } from "./rules";
import type { SceneHandles } from "./scene";
import { hudItems, type SessionState } from "./state";
import { fill } from "./text";
import type { Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";

/** Shared session context handed to every part of the flow. */
export interface Context {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: SceneHandles;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly alive: () => boolean;
}

/** Feedback, mistakes, flying boxes, and how a level ends. */
export function createOutcome(context: Context) {
  const { stage, tween, specification, labels, state, emit, alive } = context;
  const { palette } = stage;
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });

  const toast = (text: string, tone: ToastTone = "info") => {
    emit({ type: "toast", text, tone });
    state.quietUntil = state.elapsed + 1.8;
  };

  const lose = (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    hud();
    emit({ type: "lose", reason });
  };

  /** A mistake costs one measure of the elders' trust; at zero the level is lost. */
  const mistake = async (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, trust: state.trust - 1 });
    shake(stage, 0.1, 0.3);
    toast(why, "bad");
    hud();
    if (state.trust > 0) return;
    state.isDone = true;
    await tween.wait(1.4);
    if (alive()) emit({ type: "lose", reason: fill(labels.loseTrust, { why }) });
  };

  const cheer = (text: string, at: THREE.Vector3) => {
    toast(text, "good");
    burst(stage, at, palette.gold, 18);
  };

  /** A small box flies along an arc from one place to another, then disappears. */
  const fly = async (from: THREE.Vector3, to: THREE.Vector3, color: string) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.4), makeRisoMaterial({ color, halftone: 0.3 }));
    box.position.copy(from);
    box.castShadow = true;
    stage.root.add(box);
    const mid = from
      .clone()
      .lerp(to, 0.5)
      .setY(Math.max(from.y, to.y) + 1.2);
    await tween.to(box.position, { x: mid.x, y: mid.y, z: mid.z }, 0.3, EASE.outCubic);
    await tween.to(box.position, { x: to.x, y: to.y, z: to.z }, 0.3, EASE.inOutCubic);
    box.removeFromParent();
    box.geometry.dispose();
    box.material.dispose();
  };

  /** The endless demands of the chest of all memberships, rising one after another. */
  const chain = async (texts: string[], at: THREE.Vector3) => {
    const accumulateDemands = async (previous: Promise<void>, demand: string, index: number) => {
      await previous;
      if (!alive()) return;
      floatText(stage, at.clone().setY(at.y + index * 0.25), demand, palette.night);
      await tween.wait(0.35);
    };
    await texts.reduce(accumulateDemands, Promise.resolve());
  };

  const win = async (at: THREE.Vector3) => {
    state.isDone = true;
    hud();
    burst(stage, at, palette.gold, 30);
    await tween.wait(0.9);
    if (!alive()) return;
    const stars = starsFor(state.mistakes, state.elapsed, specification.targetSeconds);
    emit({
      type: "win",
      stars,
      note: fill(labels.winNote, { seconds: Math.round(state.elapsed), mistakes: state.mistakes }),
    });
  };

  return { hud, toast, lose, mistake, cheer, fly, chain, win };
}

export type Outcome = ReturnType<typeof createOutcome>;
