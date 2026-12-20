import * as THREE from "three";
import { burst, EASE, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { blemishOf, starsFor, type Stamp } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type SessionState } from "./state";
import { boatOf, fill, introText } from "./text";
import type { Labels, Specification, Step } from "./types";
import type { ToastTone } from "../engine/types";

export interface FlowDependencies {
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

/** Seconds a toast stays readable (as the shell times it). */
const readSeconds = (text: string) => Math.min(7, Math.max(2.2, 0.9 + text.length * 0.055));

type MistakeKind = "witness" | "reason";

/** Checks one after another, Haruna's patience that mistakes cost, and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const said = { count: 0 };
  const step = (): Step => specification.steps[state.step] ?? specification.steps[0];
  const toast = (text: string, tone: ToastTone) => {
    said.count += 1;
    emit({ type: "toast", text, tone });
  };
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const synchronize = () => {
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const floatAt = (point: THREE.Vector3 | null, text: string, color: string) =>
    floatText(stage, scene.world((point ?? new THREE.Vector3()).clone().setY(1.4)), text, color);

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  /** Opens a check; its intro waits until the last explanation has been read. */
  const openStep = async (index: number, quietFor = 0) => {
    const step = specification.steps[index];
    Object.assign(state, {
      step: index,
      slots: [null, null, null],
      cursor: 0,
      result: null,
      tried: [],
      flash: null,
      isBusy: false,
    });
    scene.layer.desk?.setStamp(null, true);
    synchronize();
    const hasMoved = index > 0 && (step.boat ?? 0) !== (specification.steps[index - 1].boat ?? 0);
    const text = hasMoved
      ? `${fill(labels.newBoat, { name: boatOf(specification, step).name })} ${introText(labels, step)}`
      : introText(labels, step);
    const mark = said.count;
    if (quietFor > 0) await tween.wait(quietFor);
    if (alive() && !state.isDone && state.step === index && said.count === mark) toast(text, "info");
  };

  /** A wrong witness or a wrong reason: Haruna's patience drops, and the concept says why. */
  const mistake = (kind: MistakeKind, why: string, at: THREE.Vector3 | null) => {
    if (kind === "witness") state.wrongWitness += 1;
    else state.wrongReason += 1;
    state.patience = Math.max(0, state.patience - 1);
    shake(stage, 0.1, 0.3);
    floatAt(at, labels.floatWrong, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.patience <= 0) void lose(fill(labels.loseTrust, { why }));
  };

  const win = () => {
    state.isDone = true;
    synchronize();
    const stars = starsFor(blemishOf(state, specification.freeLooks));
    const note = fill(labels.winNote, {
      wrongWitness: state.wrongWitness,
      wrongReason: state.wrongReason,
      looks: state.looks,
      free: specification.freeLooks,
    });
    emit({ type: "win", stars, note });
  };

  /** The check is settled: the stamp lands, the reason is read, then the next check opens or the level is won. */
  const finish = async (stamp: Stamp, text: string, at: THREE.Vector3 | null) => {
    const { desk } = scene.layer;
    Object.assign(state, { isBusy: true });
    state.stamps[state.step] = stamp;
    desk?.setStamp(stamp === "ok" ? labels.stampOk : labels.stampFail, stamp === "ok");
    if (desk) {
      const goal = desk.stamp.scale.clone();
      desk.stamp.scale.multiplyScalar(1.8);
      void tween.to(desk.stamp.scale, { x: goal.x, y: goal.y }, 0.35, EASE.outBack);
    }
    burst(
      stage,
      scene.world((desk?.lawAt ?? at ?? new THREE.Vector3()).clone().setY(1.2)),
      stamp === "ok" ? palette.sage : palette.gold,
      26
    );
    floatAt(at, labels.floatOk, palette.sage);
    toast(text, "good");
    synchronize();
    const read = readSeconds(text);
    const hasMore = state.step + 1 < specification.steps.length;
    await tween.wait(hasMore ? 2 : Math.min(read, 4.5));
    if (!alive() || state.isDone) return;
    if (hasMore) return openStep(state.step + 1, Math.max(0, read - 2));
    win();
  };

  return { step, toast, hud, synchronize, idle, openStep, mistake, finish, lose, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
