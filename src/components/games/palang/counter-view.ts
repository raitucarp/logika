import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import { createLooks } from "./looks";
import { mismatches } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { optionText, signText } from "./words";
import type { Labels, Specification, Step } from "./types";
import type { SlipLook } from "./rows";
import type { PlaqueLook } from "./plaques";

export interface SynchronizeRowSlipInput {
  set: (look: SlipLook, caption: string) => void;
}

interface SynchronizePlaqueInput {
  set: (caption: string, look: PlaqueLook) => void;
}

export interface CounterViewContext {
  layer: Scene["layer"];
  focus: ReturnType<typeof createLooks>["focus"];
  labels: Labels;
  valueLook: ReturnType<typeof createLooks>["valueLook"];
  flashed: ReturnType<typeof createLooks>["flashed"];
  step: (sessionState: SessionState) => Step;
  specification: Specification;
  plaqueLook: ReturnType<typeof createLooks>["plaqueLook"];
}

export const createCounterView = ({
  layer,
  focus,
  labels,
  valueLook,
  flashed,
  step,
  specification,
  plaqueLook,
}: CounterViewContext) => {
  const synchronizeCounter = (state: SessionState, step: Step) => {
    const counter = layer.board?.counter;
    if (!counter) return;
    const focusedRow = focus(state, step);
    const odd = focusedRow === null || focusedRow < 0 ? [] : mismatches(state.truth, focusedRow);
    counter.setName(step.kind === "jebak" ? labels.dName : labels.abarName, "abar");
    counter.setBody("abar");
    const synchronizeCounterSlip = ({ set }: SynchronizeRowSlipInput, index: number) => {
      const whenJebak = () => includes(state.diagonalSet, index);
      const isHouseUndecided = () => state.diagonal[index] === null;
      const otherwiseIsMember = () => !state.diagonal[index];
      const isMember = match(step)
        .when(constant(step.kind === "jebak"), whenJebak)
        .when(isHouseUndecided, constant(null))
        .otherwise(otherwiseIsMember);
      const [base, text] = valueLook(isMember, index);
      const whenCounterFocused = () => (includes(odd, index) ? "differ" : "same");
      const difference = match(focusedRow)
        .when(
          constant(focusedRow !== null && focusedRow >= 0 && (step.kind === "coba" || index === focusedRow)),
          whenCounterFocused
        )
        .otherwise(constant(null));
      set(flashed(state, -1, index) ?? difference ?? base, step.kind === "jebak" && !isMember ? labels.cellOut : text);
    };
    counter.slips.forEach(synchronizeCounterSlip);
  };

  const synchronizePlaques = (state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const currentStep = step(state);
    const synchronizePlaque = ({ set }: SynchronizePlaqueInput, index: number) => {
      const option = state.options[index];
      set(
        option && !state.isDone ? optionText(labels, specification, state, currentStep, option) : "",
        option ? plaqueLook(state, currentStep, option, index) : "plain"
      );
    };
    board.plaques.plaques.forEach(synchronizePlaque);
    board.plaques.setSign(
      state.isDone && state.trust > 0 ? labels.signDone : signText(labels, specification, state, currentStep)
    );
  };

  return { synchronizeCounter, synchronizePlaques };
};
