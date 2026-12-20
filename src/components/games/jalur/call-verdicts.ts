import * as THREE from "three";
import { burst, EASE } from "../engine";
import { blemishOf, starsFor } from "./rules";
import { type Flash } from "./session-types";
import { callIntro } from "./text";
import { fill } from "./seat-text";
import type { Call } from "./types";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow";

export interface CallVerdictsContext {
  state: FlowDependencies["state"];
  synchronize: () => void;
  specification: FlowDependencies["specification"];
  emit: FlowDependencies["emit"];
  calls: Call[];
  labels: FlowDependencies["labels"];
  scene: FlowDependencies["scene"];
  toast: (text: string, tone: ToastTone) => void;
  tween: FlowDependencies["tween"];
  alive: FlowDependencies["alive"];
  stage: FlowDependencies["stage"];
  palette: FlowDependencies["stage"]["palette"];
}

export const createCallVerdicts = ({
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
}: CallVerdictsContext) => {
  const win = () => {
    state.isDone = true;
    synchronize();
    const variables = {
      mistakes: state.mistakes,
      slow: state.slow,
      time: Math.round(state.raceTime),
      par: specification.race?.targetSeconds ?? 0,
    };
    emit({
      type: "win",
      stars: starsFor(blemishOf(state)),
      note: fill(calls.length ? labels.winNote : labels.winNoteBoard, variables),
    });
  };

  const openCall = (index: number, lead = "") => {
    const call = calls[index];
    if (!call) return;
    Object.assign(state, {
      phase: "pacu",
      call: index,
      typed: "",
      work: call.at === undefined ? [] : [call.at],
      timer: specification.race?.quick ?? null,
      flash: null,
      isBusy: false,
    });
    scene.board.strike();
    toast(`${lead}${callIntro(labels, specification, call)}`, "info");
    synchronize();
  };

  /** All rowers seated: every clan keeps boarding by the rule, then the drum starts the race (or the level is won). */
  const startRace = async (text: string) => {
    Object.assign(state, { isAllFull: true, isBusy: true, typed: "", flash: null });
    toast(text, "good");
    synchronize();
    await tween.wait(calls.length ? 3.2 : 1.4);
    if (!alive() || state.isDone) return;
    if (!calls.length) return win();
    openCall(0, `${labels.raceStart} `);
  };

  const finishRace = async () => {
    Object.assign(state, {
      phase: "selesai",
      over: state.raceTime > (specification.race?.targetSeconds ?? Infinity) ? 1 : 0,
      timer: null,
    });
    toast(fill(labels.finish, { t: Math.round(state.raceTime) }), "good");
    synchronize();
    await tween.wait(1.4);
    if (alive() && !state.isDone) win();
  };

  /** A right answer: the crew surges through the rest of the call's stretch, then the next call comes. */
  const answered = async (text: string, flash: Flash | null, at: THREE.Vector3 | null) => {
    Object.assign(state, { isBusy: true, timer: null, flash, beat: 1, typed: "" });
    burst(stage, scene.world((at ?? new THREE.Vector3()).clone().setY(0.8)), palette.gold, 24);
    toast(text, "good");
    scene.board.strike();
    synchronize();
    await tween.to(state, { progress: (state.call + 1) / calls.length }, 0.8, EASE.outCubic);
    if (!alive() || state.isDone) return;
    if (state.call + 1 < calls.length) return openCall(state.call + 1);
    void finishRace();
  };

  return { openCall, startRace, answered };
};
