import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Bisect } from "./bisect";
import type { Choosing } from "./choose";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Tuning } from "./tuning";
import { constant } from "lodash-es";
import { handled, shownChain } from "./input-helpers";

export interface InputDependencies {
  readonly stage: IsometricStage;
  readonly state: SessionState;
  readonly flow: Flow;
  readonly tuning: Tuning;
  readonly choosing: Choosing;
  readonly bisect: Bisect;
  readonly plaqueIds: () => string[];
  readonly press: (id: string) => void;
}

/**
 * Maps pointer and keyboard input to the actions. A click on a string puts
 * the gate after that turn (settle steps) or shows its pitches on the note
 * board; a click on a plaque presses it. Keys: 1–9 press the plaques in
 * order; in the digit steps 0–9 strike a digit; Space turns the peg; the
 * arrows move the gate; Enter listens, locks, pairs or lets the pegs meet.
 */
export function createInput(dependencies: InputDependencies) {
  const { stage, state, flow, tuning, choosing, bisect, plaqueIds } = dependencies;

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shownChain(hit)) return null;
    const { userData } = hit;
    if (typeof userData.plaque === "string") return { plaque: userData.plaque };
    return typeof userData.turn === "number" ? { turn: userData.turn } : null;
  };

  const plaque = (id: string) => {
    dependencies.press(id);
    const whenSettle = () =>
      match(id)
        .with("turn", tuning.turn)
        .with("listen", tuning.listen)
        .with("never", tuning.never)
        .otherwise(constant(undefined));
    const whenDigitsPlaque = () => (id === "lock" ? tuning.lock() : tuning.strike(Number(id.slice(1))));
    const whenBisectPlaque = () => (id === "meet" ? bisect.meet() : bisect.test(id === "down" ? "down" : "up"));
    const otherwiseChoosing = () => choosing.press(id);
    match(flow.step())
      .with({ kind: "settle" }, whenSettle)
      .with({ kind: "digits" }, whenDigitsPlaque)
      .with({ kind: "bisect" }, whenBisectPlaque)
      .otherwise(otherwiseChoosing);
  };

  const tapString = (turn: number) => {
    if (flow.step().kind === "settle") return tuning.gate(turn);
    state.hover = { turn };
    flow.synchronize();
  };

  const tap = (target: Target | null) => {
    if (!target) return;
    if (target.plaque) return plaque(target.plaque);
    if (target.turn !== undefined) tapString(target.turn);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => {
      if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
      state.hover = target;
      flow.synchronize();
    };
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  /** Enter: the step's committing plaque. */
  const commit = () => {
    const whenSettleOrMix = () => plaque("listen");
    const whenDigitsCommit = () => plaque("lock");
    const whenPair = () => plaque("join");
    const whenBisectCommit = () => plaque("meet");
    return match(flow.step().kind)
      .with("settle", "mix", whenSettleOrMix)
      .with("digits", whenDigitsCommit)
      .with("pair", whenPair)
      .with("bisect", whenBisectCommit)
      .otherwise(constant(undefined));
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const kind = flow.step().kind;
    const isDigitKey = (pressedKey: string) => kind === "digits" && /^[0-9]$/.test(pressedKey);
    const whenDigitKey = (pressedKey: string) => {
      const strikeDigit = () => plaque(`d${pressedKey}`);
      return handled(strikeDigit);
    };
    const isPlaqueKey = (pressedKey: string) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= plaqueIds().length;
    const whenPlaqueKey = (pressedKey: string) => {
      const pressNumberedPlaque = () => plaque(plaqueIds()[Number(pressedKey) - 1]);
      return handled(pressNumberedPlaque);
    };
    const whenSpace = () => {
      const turnPeg = () => (kind === "settle" ? plaque("turn") : undefined);
      return handled(turnPeg);
    };
    const whenArrowLeft = () => {
      const moveGateLeft = () => tuning.moveGate(-1);
      return handled(moveGateLeft);
    };
    const whenArrowRight = () => {
      const moveGateRight = () => tuning.moveGate(1);
      return handled(moveGateRight);
    };
    const whenEnter = () => handled(commit);
    const whenEscape = () => {
      const clearChoices = () => {
        Object.assign(state, { left: null, right: null, picks: [], candidateDigit: null });
        flow.synchronize();
      };
      return handled(clearChoices);
    };
    return match(key)
      .when(isDigitKey, whenDigitKey)
      .when(isPlaqueKey, whenPlaqueKey)
      .with(" ", whenSpace)
      .with("ArrowLeft", whenArrowLeft)
      .with("ArrowRight", whenArrowRight)
      .with("Enter", whenEnter)
      .with("Escape", whenEscape)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
