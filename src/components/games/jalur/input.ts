import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import { turnPage, type Boarding } from "./boarding";
import type { Calls } from "./calls";
import type { Flow } from "./flow";
import type { KeyId } from "./keypad";
import type { Scene } from "./scene";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Labels } from "./types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Keys: digits type a
 * number (a comma separates suku and urutan), Backspace deletes, Enter
 * confirms, H halves, T divides by three, + adds one, K answers "empty
 * seat", the arrow keys (and the page keys or rafts) turn the jalur's page.
 */
export function createInput(stage: IsoStage, state: SessionState, labels: Labels, deps: { readonly flow: Flow; readonly boarding: Boarding; readonly calls: Calls; readonly scene: Scene; readonly onHover: () => void }) {
  const { flow, boarding, calls, scene, onHover } = deps;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    // Hidden keys (helpers this level does not use) are not targets.
    if (!hit || !hit.visible) return null;
    return { slot: hit.userData.slot, cell: hit.userData.cell, key: hit.userData.key, button: hit.userData.button };
  };

  const page = (direction: -1 | 1) => {
    if (state.isDone) return;
    turnPage(state, scene, direction);
    flow.sync();
  };

  const clickSeat = (slot: number) => {
    if (!flow.idle()) return;
    if (state.phase !== "naik") return flow.toast(labels.seatIdleRace, "info");
    boarding.seatAt(state.offset + slot + 1);
  };

  const tap = (target: Target | null) =>
    match(target ?? {})
      .with({ button: "prev" }, () => page(-1))
      .with({ button: "next" }, () => page(1))
      .with({ key: "prev" }, () => page(-1))
      .with({ key: "next" }, () => page(1))
      .when(({ slot }) => typeof slot === "number", ({ slot }) => clickSeat(slot ?? 0))
      .when(({ cell }) => typeof cell === "string", ({ cell }) => calls.pickCell(cell ?? ""))
      .when(({ key }) => typeof key === "string", ({ key }) => calls.key(key ?? "ok"))
      .otherwise(() => undefined);

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => {
        if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
        state.hover = target;
        onHover();
      })
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  const press = (id: KeyId) => handled(() => calls.key(id));

  const onKey = (key: string) => {
    if (state.isDone) return false;
    return match(key.toLowerCase())
      .when((pressedKey) => /^[0-9]$/.test(pressedKey), (pressedKey) => press(pressedKey as KeyId)())
      .with(",", ".", press("comma"))
      .with("backspace", press("back"))
      .with("enter", press("ok"))
      .with("h", "/", press("half"))
      .with("t", press("third"))
      .with("+", "=", press("plus"))
      .with("k", press("empty"))
      .with("arrowleft", handled(() => page(-1)))
      .with("arrowright", handled(() => page(1)))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
