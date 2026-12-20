import * as THREE from "three";
import { every } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import { starsFor } from "./rules";
import { penaltyOf, type OrderRun } from "./state";
import { fill } from "./text";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow";

type PenalizeKind = "wasted" | "wrong";

export interface FlowVerdictsContext {
  state: FlowDependencies["state"];
  changed: () => void;
  alive: FlowDependencies["alive"];
  emit: FlowDependencies["emit"];
  tween: FlowDependencies["tween"];
  labels: FlowDependencies["labels"];
  specification: FlowDependencies["specification"];
  stage: FlowDependencies["stage"];
  boardTop: () => THREE.Vector3;
  palette: FlowDependencies["stage"]["palette"];
  toast: (text: string, tone: ToastTone) => void;
  world: (local: THREE.Vector3) => THREE.Vector3;
  autoChoose: () => void;
}

export const createFlowVerdicts = ({
  state,
  changed,
  alive,
  emit,
  tween,
  labels,
  specification,
  stage,
  boardTop,
  palette,
  toast,
  world,
  autoChoose,
}: FlowVerdictsContext) => {
  const lose = (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    changed();
    const reportLoss = () => alive() && emit({ type: "lose", reason });
    void tween.wait(1.2).then(reportLoss);
  };

  const win = () => {
    state.isDone = true;
    changed();
    const note = fill(labels.winNote, { late: state.late, wasted: state.wasted, wrong: state.wrong });
    const reportWin = () =>
      alive() && emit({ type: "win", stars: starsFor(penaltyOf(state), specification.stars), note });
    void tween.wait(1.4).then(reportWin);
  };

  /** A mistake explained by the concept: it uses one spare batch; with none left the level is lost. */
  const penalize = (why: string, kind: PenalizeKind) => {
    if (state.isDone) return;
    state[kind] += 1;
    shake(stage, 0.1, 0.3);
    floatText(stage, boardTop(), labels.floatWrong, palette.soga);
    toast(why, "bad");
    if (state.spare <= 0) return lose(fill(labels.loseSpare, { why }));
    state.spare -= 1;
    changed();
  };

  /** An order is done (served, rightly refused, or answered). */
  const complete = (orderRun: OrderRun, text: string, at: THREE.Vector3 | null, isGood = true) => {
    if (state.isDone) return;
    Object.assign(orderRun, { status: "done" });
    state.served += 1;
    if (isGood) {
      burst(stage, at ? world(at) : boardTop(), palette.gold, 26);
      floatText(stage, boardTop(), labels.floatDone, palette.sage);
      toast(text, "good");
    }
    autoChoose();
    changed();
    const isDoneForComplete = ({ status }: OrderRun) => status === "done";
    if (every(state.runs, isDoneForComplete)) win();
  };

  return { lose, penalize, complete };
};
