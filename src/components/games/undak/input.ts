import { includes, range, reject } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { SessionState, Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

/** Maps pointer and keyboard input to controller and flow actions. */
export function createInput(stage: IsoStage, state: SessionState, controller: Controller, flow: Flow) {
  const { info, burn, carve } = flow;
  const { hoverAt, tap, tapTerrace, tapStone, deselect } = controller;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data ? { stone: data.stone, terrace: data.terrace, slip: data.slip, basket: data.basket, action: data.action, elder: data.elder } : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => hoverAt(target))
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  /**
   * Digits: in the lontar phase they burn slip n, in the carving phase they
   * carve basket slip n; while building they pick stone n, or — with a stone
   * in hand — set it on terrace n.
   */
  const digit = (n: number) => {
    const round = info();
    match(state.phase)
      .with("strip", () => burn(n - 1))
      .with("close", () => {
        const waiting = reject(range(round.basket.length), (index) => includes(state.added, index));
        if (waiting[n - 1] !== undefined) carve(waiting[n - 1]);
      })
      .with("build", () => (state.held ? tapTerrace(n) : round.spec.stones[n - 1] && tapStone(round.spec.stones[n - 1].id)))
      .with("settled", () => undefined)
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
    return match(key)
      .when((pressedKey) => /^[1-9]$/.test(pressedKey), (pressedKey) => handled(() => digit(Number(pressedKey)))())
      .with("g", "G", handled(() => flow.gong()))
      .with("Escape", handled(() => deselect()))
      .with("Backspace", "0", handled(back))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
