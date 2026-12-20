import * as THREE from "three";
import { burst, floatText, shake } from "../engine";
import { canBeDone, formationIn, seatingFor, type RoundInformation } from "./round";
import { fewestMoves, starsFor } from "./rules";
import { fill, introText } from "./text";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow";

export interface VerdictsContext {
  state: FlowDependencies["state"];
  synchronize: () => void;
  tween: FlowDependencies["tween"];
  alive: FlowDependencies["alive"];
  emit: FlowDependencies["emit"];
  roundInformation: FlowDependencies["roundInformation"];
  scene: FlowDependencies["scene"];
  toast: (text: string, tone: ToastTone) => void;
  labels: FlowDependencies["labels"];
  stage: FlowDependencies["stage"];
  boardTop: () => THREE.Vector3;
  palette: FlowDependencies["stage"]["palette"];
  currentRound: () => RoundInformation;
}

export const createVerdicts = ({
  state,
  synchronize,
  tween,
  alive,
  emit,
  roundInformation,
  scene,
  toast,
  labels,
  stage,
  boardTop,
  palette,
  currentRound,
}: VerdictsContext) => {
  const lose = async (reason: string, wait = 1.2) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  const openRound = (index: number) => {
    const openedRound = roundInformation[index];
    const seating = seatingFor(openedRound.specification, state);
    const parent = canBeDone(openedRound, seating)
      ? fewestMoves(openedRound.moves, formationIn(openedRound, seating))
      : 0;
    Object.assign(state, {
      round: index,
      ...seating,
      targetMoves: parent,
      marks: [],
      answered: 0,
      selected: null,
      hover: null,
      moves: 0,
      beat: 0,
      flash: null,
      isBusy: false,
    });
    scene.setRound(openedRound);
    synchronize();
    toast(introText(openedRound, labels), "info");
  };

  /** A mistake costs one semangat and starts the bar again; the witnesses light up. */
  const mistake = (why: string, rugs: string[] = []) => {
    Object.assign(state, {
      mistakes: state.mistakes + 1,
      spirit: Math.max(0, state.spirit - 1),
      beat: 0,
      selected: null,
      flash: { rugs, tone: "bad" },
    });
    shake(stage, 0.1, 0.3);
    floatText(stage, boardTop(), labels.floatWrong, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.spirit <= 0) void lose(fill(labels.loseSpirit, { why }), 1.6);
  };

  const win = () => {
    state.isDone = true;
    synchronize();
    emit({
      type: "win",
      stars: starsFor(state.extra, state.late, state.mistakes),
      note: fill(labels.winNote, { extra: state.extra, late: state.late, mistakes: state.mistakes }),
    });
  };

  /** The round is done: celebrate, then the next round comes or the level is won. */
  const finish = async (text: string) => {
    const round = currentRound();
    Object.assign(state, {
      isBusy: true,
      selected: null,
      extra: state.extra + Math.max(0, state.moves - state.targetMoves),
      flash: { rugs: round.specification.rugs, tone: "good" },
    });
    burst(stage, boardTop(), palette.gold, 26);
    floatText(stage, boardTop(), labels.floatDone, palette.sage);
    toast(text, "good");
    synchronize();
    const hasMore = state.round + 1 < roundInformation.length;
    await tween.wait(hasMore ? 1.6 : 0.9);
    if (!alive() || state.isDone) return;
    if (hasMore) return openRound(state.round + 1);
    win();
  };

  return { openRound, mistake, finish };
};
