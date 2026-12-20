import { constant, includes, range, reject } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { SessionState, Target } from "./state";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const isDigitKey = (pressedKey: string) => /^[1-9]$/.test(pressedKey);

/** Maps pointer and keyboard input to controller and flow actions. */
export function createInput(stage: IsometricStage, state: SessionState, controller: Controller, flow: Flow) {
  const { information, burn, carve } = flow;
  const { hoverAt, tap, tapTerrace, tapStone, deselect } = controller;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data
      ? {
          stone: data.stone,
          terrace: data.terrace,
          slip: data.slip,
          basket: data.basket,
          action: data.action,
          elder: data.elder,
        }
      : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  /**
   * Digits: in the lontar phase they burn slip n, in the carving phase they
   * carve basket slip n; while building they pick stone n, or — with a stone
   * in hand — set it on terrace n.
   */
  const digit = (pressedNumber: number) => {
    const round = information();
    const whenStrip = () => burn(pressedNumber - 1);
    const whenClose = () => {
      const isInAdded = (index: number) => includes(state.added, index);
      const waiting = reject(range(round.basket.length), isInAdded);
      if (waiting[pressedNumber - 1] !== undefined) carve(waiting[pressedNumber - 1]);
    };
    const whenBuild = () =>
      state.held
        ? tapTerrace(pressedNumber)
        : round.specification.stones[pressedNumber - 1] && tapStone(round.specification.stones[pressedNumber - 1].id);
    match(state.phase)
      .with("strip", whenStrip)
      .with("close", whenClose)
      .with("build", whenBuild)
      .with("settled", constant(undefined))
      .exhaustive();
  };

  /** Backspace (or 0) sends the stone in hand back to the yard. */
  const back = () => {
    const { held } = state;
    if (held && state.placed[held] !== undefined) tapStone(held);
    else deselect();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const whenDigitKey = (pressedKey: string) => {
      const pressDigit = () => digit(Number(pressedKey));
      return handled(pressDigit)();
    };
    const strikeGong = () => flow.gong();
    const deselectStone = () => deselect();
    return match(key)
      .when(isDigitKey, whenDigitKey)
      .with("g", "G", handled(strikeGong))
      .with("Escape", handled(deselectStone))
      .with("Backspace", "0", handled(back))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
