import * as THREE from "three";
import { burst, floatText, shake } from "../engine";
import { fill } from "./text";
import { starsFor } from "./verdict";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow";

export interface FlowVerdictsContext {
  state: FlowDependencies["state"];
  changed: () => void;
  alive: FlowDependencies["alive"];
  emit: FlowDependencies["emit"];
  tween: FlowDependencies["tween"];
  stage: FlowDependencies["stage"];
  scene: FlowDependencies["scene"];
  labels: FlowDependencies["labels"];
  palette: FlowDependencies["stage"]["palette"];
  toast: (text: string, tone: ToastTone) => void;
  specification: FlowDependencies["specification"];
  jump: (door: number) => void;
}

export const createFlowVerdicts = ({
  state,
  changed,
  alive,
  emit,
  tween,
  stage,
  scene,
  labels,
  palette,
  toast,
  specification,
  jump,
}: FlowVerdictsContext) => {
  const lose = (reason: string) => {
    if (state.isDone) return;
    Object.assign(state, { isDone: true, isBusy: true });
    changed();
    const announceLoss = () => alive() && emit({ type: "lose", reason });
    void tween.wait(1.1).then(announceLoss);
  };

  /** A mistake explained by the concept: one pelita goes out. */
  const penalize = (why: string, at?: THREE.Vector3) => {
    Object.assign(state, { mistakes: state.mistakes + 1, lamps: state.lamps - 1 });
    shake(stage, 0.1, 0.3);
    floatText(stage, at ?? scene.doorWorld(state.focus), labels.floatWrong, palette.soga);
    toast(why, "bad");
    changed();
    if (state.lamps <= 0) lose(fill(labels.loseLamps, { why }));
  };

  const openRound = (index: number) => {
    const round = specification.rounds[index];
    Object.assign(state, {
      round: index,
      phase: round.kind === "judge" ? "judge" : "edit",
      program: [],
      start: 0,
      chips: [],
      tail: "wait",
      turns: {},
      called: [],
      ask: null,
      passed: null,
      repeats: null,
      fails: 0,
      isBusy: false,
    });
    const first = round.kind === "program" ? round.starts[0] : undefined;
    jump(typeof first === "number" ? first : 0);
    toast(fill(labels.roundIntro, { title: round.title, n: index + 1, total: specification.rounds.length }), "info");
    changed();
  };

  const win = () => {
    state.isDone = true;
    changed();
    emit({
      type: "win",
      stars: starsFor(state.mistakes, state.over),
      note: fill(labels.winNote, { mistakes: state.mistakes, over: state.over }),
    });
  };

  /** The round is done: a word (if any), a pause long enough to read `read`, then the next round or the win. */
  const finishRound = (text: string | null, isGood = true, read = text) => {
    if (state.isDone) return;
    state.isBusy = true;
    if (isGood) {
      burst(stage, scene.doorWorld(state.focus), palette.gold, 26);
      floatText(stage, scene.doorWorld(state.focus).add(new THREE.Vector3(0, 0.6, 0)), labels.floatDone, palette.sage);
    }
    if (text) toast(text, isGood ? "good" : "bad");
    changed();
    const pause = Math.min(5.5, 1.6 + (read?.length ?? 0) * 0.02);
    const openNextRound = () => {
      if (!alive() || state.isDone) return;
      if (state.round + 1 >= specification.rounds.length) return win();
      openRound(state.round + 1);
    };
    void tween.wait(pause).then(openNextRound);
  };

  return { lose, penalize, openRound, finishRound };
};
