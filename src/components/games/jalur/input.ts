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
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/**
 * Maps pointer and keyboard input to the actions. Keys: digits type a
 * number (a comma separates suku and urutan), Backspace deletes, Enter
 * confirms, H halves, T divides by three, + adds one, K answers "empty
 * seat", the arrow keys (and the page keys or rafts) turn the jalur's page.
 */
export function createInput(stage: IsoStage, state: SessionState, labels: Labels, deps: { flow: Flow; boarding: Boarding; calls: Calls; scene: Scene; onHover: () => void }) {
  const { flow, boarding, calls } = deps;
  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    // Hidden keys (helpers this level does not use) are not targets.
    if (!hit || !hit.visible) return null;
    return { slot: hit.userData.slot, cell: hit.userData.cell, key: hit.userData.key, button: hit.userData.button };
  };

  const page = (dir: -1 | 1) => {
    if (state.done) return;
    turnPage(state, deps.scene, dir);
    flow.sync();
  };

  const clickSeat = (slot: number) => {
    if (!flow.idle()) return;
    if (state.phase !== "naik") return flow.toast(labels.seatIdleRace, "info");
    boarding.seatAt(state.offset + slot + 1);
  };

  const tap = (t: Target | null) =>
    match(t ?? {})
      .with({ button: "prev" }, () => page(-1))
      .with({ button: "next" }, () => page(1))
      .with({ key: "prev" }, () => page(-1))
      .with({ key: "next" }, () => page(1))
      .when((x) => typeof x.slot === "number", (x) => clickSeat(x.slot ?? 0))
      .when((x) => typeof x.cell === "string", (x) => calls.pickCell(x.cell ?? ""))
      .when((x) => typeof x.key === "string", (x) => calls.key(x.key ?? "ok"))
      .otherwise(() => undefined);

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
        state.hover = t;
        deps.onHover();
      })
      .with("down", () => tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const press = (id: KeyId) => handled(() => calls.key(id));

  const onKey = (key: string) => {
    if (state.done) return false;
    return match(key.toLowerCase())
      .when((k) => /^[0-9]$/.test(k), (k) => press(k as KeyId)())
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
