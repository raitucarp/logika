import { includes, range, reject } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { SessionState, Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

/** Maps pointer and keyboard input to controller and flow actions. */
export function createInput(stage: IsoStage, state: SessionState, ctl: Controller, flow: Flow) {
  const targetAt = (p: StagePointer): Target | null => {
    const data = stage.pick(p.clientX, p.clientY)?.userData;
    return data ? { stone: data.stone, terrace: data.terrace, slip: data.slip, basket: data.basket, action: data.action, elder: data.elder } : null;
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => ctl.hoverAt(t))
      .with("down", () => ctl.tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  /**
   * Digits: in the lontar phase they burn slip n, in the carving phase they
   * carve basket slip n; while building they pick stone n, or — with a stone
   * in hand — set it on terrace n.
   */
  const digit = (n: number) => {
    const r = flow.info();
    match(state.phase)
      .with("strip", () => flow.burn(n - 1))
      .with("close", () => {
        const waiting = reject(range(r.basket.length), (i) => includes(state.added, i));
        if (waiting[n - 1] !== undefined) flow.carve(waiting[n - 1]);
      })
      .with("build", () => (state.held ? ctl.tapTerrace(n) : r.spec.stones[n - 1] && ctl.tapStone(r.spec.stones[n - 1].id)))
      .with("settled", () => undefined)
      .exhaustive();
  };

  /** Backspace (or 0) sends the stone in hand back to the yard. */
  const back = () => {
    const held = state.held;
    if (held && state.placed[held] !== undefined) ctl.tapStone(held);
    else ctl.deselect();
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    return match(key)
      .when((k) => /^[1-9]$/.test(k), (k) => handled(() => digit(Number(k)))())
      .with("g", "G", handled(() => flow.gong()))
      .with("Escape", handled(() => ctl.deselect()))
      .with("Backspace", "0", handled(back))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
