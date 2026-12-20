import * as THREE from "three";
import { constant, floor } from "lodash-es";
import { match } from "ts-pattern";
import { floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { drift } from "./rules";
import type { Scene } from "./scene";
import { hudItems } from "./state";
import { type Flash, type SessionState } from "./session-types";
import { fill } from "./seat-text";
import type { Call, Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";
import { createCallVerdicts } from "./call-verdicts";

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

/** Boarding, then the race: calls one after another, the crew's spirit, the rival, and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const calls = specification.race?.calls ?? [];
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const synchronize = () => {
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const call = (): Call | undefined => (state.phase === "pacu" ? calls[state.call] : undefined);
  const floatAt = (point: THREE.Vector3 | null, text: string, color: string) =>
    floatText(stage, scene.world((point ?? new THREE.Vector3()).clone().setY(1.4)), text, color);

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  /** A mistake: the crew loses a little spirit and the rhythm breaks; the concept says why. */
  const mistake = (why: string, flash: Flash | null, at: THREE.Vector3 | null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, spirit: Math.max(0, state.spirit - 1), flash, beat: 0 });
    shake(stage, 0.1, 0.3);
    floatAt(at, labels.floatWrong, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.spirit <= 0) void lose(fill(labels.loseSpirit, { why }));
  };
  const { openCall, startRace, answered } = createCallVerdicts({
    state,
    synchronize,
    specification,
    emit,
    calls,
    labels,
    scene,
    toast,
    tween,
    alive,
    stage,
    palette,
  });

  /** A good move that does not end the step (a seated rower). */
  const good = (at: THREE.Vector3 | null, text: string, flash: Flash | null) => {
    state.flash = flash;
    floatAt(at, text, palette.sage);
    synchronize();
  };

  const life = { stroke: 0 };

  /** The race clock, the drifting jalur, the slow beat, the rival; the scenery slides by with the pace. */
  const tick = (deltaSeconds: number) => {
    const isRacing = state.phase === "pacu" && !state.isDone;
    state.beat +=
      (match(isRacing)
        .when(constant(state.isBusy && isRacing), constant(1))
        .when(constant(isRacing), constant(0.35))
        .otherwise(constant(0.05)) -
        state.beat) *
      (1 - Math.exp(-deltaSeconds * 2));
    state.travel += deltaSeconds * (isRacing ? 0.4 + state.beat * 3 : 0.1);
    life.stroke += deltaSeconds * (1.2 + state.beat * 6);
    if (!isRacing) return;
    const before = [floor(state.raceTime), state.timer === null ? null : Math.ceil(state.timer)];
    state.raceTime += deltaSeconds;
    if (specification.race?.rival) state.rival = Math.min(1, state.raceTime / specification.race.rival);
    if (!state.isBusy)
      state.progress = drift(state.progress, state.call, calls.length, specification.race?.quick ?? 10, deltaSeconds);
    if (state.timer !== null && state.timer > 0 && !state.isBusy) {
      state.timer = Math.max(0, state.timer - deltaSeconds);
      if (state.timer === 0) {
        state.slow += 1;
        toast(labels.slow, "info");
      }
    }
    if (specification.race?.rival && state.rival > state.progress + 0.06 && !state.isRivalWarned) {
      state.isRivalWarned = true;
      toast(labels.rivalAhead, "info");
    }
    if (state.rival >= 1 && state.progress < 1) return void lose(labels.loseRival);
    if (before[0] !== floor(state.raceTime) || before[1] !== (state.timer === null ? null : Math.ceil(state.timer)))
      hud();
  };

  return {
    toast,
    hud,
    synchronize,
    idle,
    call,
    openCall,
    startRace,
    mistake,
    answered,
    good,
    lose,
    tick,
    floatAt,
    life,
  };
}

export type Flow = ReturnType<typeof createFlow>;
