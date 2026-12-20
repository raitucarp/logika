import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import { turnPage, type Boarding } from "./boarding";
import type { Calls } from "./calls";
import type { Flow } from "./flow";
import type { KeyId } from "./keypad";
import type { Scene } from "./scene";
import { sameTarget } from "./state";
import { type SessionState, type Target } from "./session-types";
import type { Labels } from "./types";
import { constant } from "lodash-es";
import type { GuardedAction, StepDirection } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const isDigitKey = (pressedKey: string) => /^[0-9]$/.test(pressedKey);

interface Dependencies {
  readonly flow: Flow;
  readonly boarding: Boarding;
  readonly calls: Calls;
  readonly scene: Scene;
  readonly onHover: () => void;
}

/**
 * Maps pointer and keyboard input to the actions. Keys: digits type a
 * number (a comma separates suku and urutan), Backspace deletes, Enter
 * confirms, H halves, T divides by three, + adds one, K answers "empty
 * seat", the arrow keys (and the page keys or rafts) turn the jalur's page.
 */
export function createInput(stage: IsometricStage, state: SessionState, labels: Labels, dependencies: Dependencies) {
  const { flow, boarding, calls, scene, onHover } = dependencies;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    // Hidden keys (helpers this level does not use) are not targets.
    if (!hit || !hit.visible) return null;
    return { slot: hit.userData.slot, cell: hit.userData.cell, key: hit.userData.key, button: hit.userData.button };
  };

  const page = (direction: StepDirection) => {
    if (state.isDone) return;
    turnPage(state, scene, direction);
    flow.synchronize();
  };

  const clickSeat = (slot: number) => {
    if (!flow.idle()) return;
    if (state.phase !== "naik") return flow.toast(labels.seatIdleRace, "info");
    boarding.seatAt(state.offset + slot + 1);
  };

  const tap = (target: Target | null) => {
    const whenPreviousButton = () => page(-1);
    const whenNext = () => page(1);
    const isNumber = ({ slot }: Target) => typeof slot === "number";
    const whenNumber = ({ slot }: Target) => clickSeat(slot ?? 0);
    const hasCell = ({ cell }: Target) => typeof cell === "string";
    const whenCell = ({ cell }: Target) => calls.pickCell(cell ?? "");
    const hasKey = ({ key }: Target) => typeof key === "string";
    const whenKey = ({ key }: Target) => calls.key(key ?? "ok");
    return match(target ?? {})
      .with({ button: "prev" }, whenPreviousButton)
      .with({ button: "next" }, whenNext)
      .with({ key: "prev" }, whenPreviousButton)
      .with({ key: "next" }, whenNext)
      .when(isNumber, whenNumber)
      .when(hasCell, whenCell)
      .when(hasKey, whenKey)
      .otherwise(constant(undefined));
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => {
      if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
      state.hover = target;
      onHover();
    };
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const press = (id: KeyId) => {
    const pressKey = () => calls.key(id);
    return handled(pressKey);
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const whenDigitKey = (pressedKey: string) => press(pressedKey as KeyId)();
    const whenPreviousButton = () => page(-1);
    const showNextPage = () => page(1);
    return match(key.toLowerCase())
      .when(isDigitKey, whenDigitKey)
      .with(",", ".", press("comma"))
      .with("backspace", press("back"))
      .with("enter", press("ok"))
      .with("h", "/", press("half"))
      .with("t", press("third"))
      .with("+", "=", press("plus"))
      .with("k", press("empty"))
      .with("arrowleft", handled(whenPreviousButton))
      .with("arrowright", handled(showNextPage))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
