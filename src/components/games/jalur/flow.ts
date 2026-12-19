import * as THREE from "three";
import { floor } from "lodash-es";
import { match } from "ts-pattern";
import { burst, EASE, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { blemishOf, drift, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type Flash, type SessionState } from "./state";
import { callIntro, fill } from "./text";
import type { Call, Labels, Spec } from "./types";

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

/** Boarding, then the race: calls one after another, the crew's spirit, the rival, and how a level ends. */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, refresh, alive } = deps;
  const { palette } = stage;
  const calls = spec.race?.calls ?? [];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const sync = () => {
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
    sync();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  /** A mistake: the crew loses a little spirit and the rhythm breaks; the concept says why. */
  const mistake = (why: string, flash: Flash | null, at: THREE.Vector3 | null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, spirit: Math.max(0, state.spirit - 1), flash, beat: 0 });
    shake(stage, 0.1, 0.3);
    floatAt(at, labels.floatWrong, palette.soga);
    toast(why, "bad");
    sync();
    if (state.spirit <= 0) void lose(fill(labels.loseSpirit, { why }));
  };

  const win = () => {
    state.isDone = true;
    sync();
    const vars = { mistakes: state.mistakes, slow: state.slow, time: Math.round(state.raceTime), par: spec.race?.par ?? 0 };
    emit({ type: "win", stars: starsFor(blemishOf(state)), note: fill(calls.length ? labels.winNote : labels.winNoteBoard, vars) });
  };

  const openCall = (index: number, lead = "") => {
    const call = calls[index];
    if (!call) return;
    Object.assign(state, { phase: "pacu", call: index, typed: "", work: call.at === undefined ? [] : [call.at], timer: spec.race?.quick ?? null, flash: null, isBusy: false });
    scene.board.strike();
    toast(`${lead}${callIntro(labels, spec, call)}`, "info");
    sync();
  };

  /** All rowers seated: every clan keeps boarding by the rule, then the drum starts the race (or the level is won). */
  const startRace = async (text: string) => {
    Object.assign(state, { isAllFull: true, isBusy: true, typed: "", flash: null });
    toast(text, "good");
    sync();
    await tween.wait(calls.length ? 3.2 : 1.4);
    if (!alive() || state.isDone) return;
    if (!calls.length) return win();
    openCall(0, `${labels.raceStart} `);
  };

  const finishRace = async () => {
    Object.assign(state, { phase: "selesai", over: state.raceTime > (spec.race?.par ?? Infinity) ? 1 : 0, timer: null });
    toast(fill(labels.finish, { t: Math.round(state.raceTime) }), "good");
    sync();
    await tween.wait(1.4);
    if (alive() && !state.isDone) win();
  };

  /** A right answer: the crew surges through the rest of the call's stretch, then the next call comes. */
  const answered = async (text: string, flash: Flash | null, at: THREE.Vector3 | null) => {
    Object.assign(state, { isBusy: true, timer: null, flash, beat: 1, typed: "" });
    burst(stage, scene.world((at ?? new THREE.Vector3()).clone().setY(0.8)), palette.gold, 24);
    toast(text, "good");
    scene.board.strike();
    sync();
    await tween.to(state, { progress: (state.call + 1) / calls.length }, 0.8, EASE.outCubic);
    if (!alive() || state.isDone) return;
    if (state.call + 1 < calls.length) return openCall(state.call + 1);
    void finishRace();
  };

  /** A good move that does not end the step (a seated rower). */
  const good = (at: THREE.Vector3 | null, text: string, flash: Flash | null) => {
    state.flash = flash;
    floatAt(at, text, palette.sage);
    sync();
  };

  const life = { stroke: 0 };

  /** The race clock, the drifting jalur, the slow beat, the rival; the scenery slides by with the pace. */
  const tick = (deltaSeconds: number) => {
    const isRacing = state.phase === "pacu" && !state.isDone;
    state.beat += (match(isRacing)
      .when(() => state.isBusy && isRacing, () => 1)
      .when(() => isRacing, () => 0.35)
      .otherwise(() => 0.05) - state.beat) * (1 - Math.exp(-deltaSeconds * 2));
    state.travel += deltaSeconds * (isRacing ? 0.4 + state.beat * 3 : 0.1);
    life.stroke += deltaSeconds * (1.2 + state.beat * 6);
    if (!isRacing) return;
    const before = [floor(state.raceTime), state.timer === null ? null : Math.ceil(state.timer)];
    state.raceTime += deltaSeconds;
    if (spec.race?.rival) state.rival = Math.min(1, state.raceTime / spec.race.rival);
    if (!state.isBusy) state.progress = drift(state.progress, state.call, calls.length, spec.race?.quick ?? 10, deltaSeconds);
    if (state.timer !== null && state.timer > 0 && !state.isBusy) {
      state.timer = Math.max(0, state.timer - deltaSeconds);
      if (state.timer === 0) {
        state.slow += 1;
        toast(labels.slow, "info");
      }
    }
    if (spec.race?.rival && state.rival > state.progress + 0.06 && !state.isRivalWarned) {
      state.isRivalWarned = true;
      toast(labels.rivalAhead, "info");
    }
    if (state.rival >= 1 && state.progress < 1) return void lose(labels.loseRival);
    if (before[0] !== floor(state.raceTime) || before[1] !== (state.timer === null ? null : Math.ceil(state.timer))) hud();
  };

  return { toast, hud, sync, idle, call, openCall, startRace, mistake, answered, good, lose, tick, floatAt, life };
}

export type Flow = ReturnType<typeof createFlow>;
