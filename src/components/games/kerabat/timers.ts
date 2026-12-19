import { floor } from "lodash-es";
import type { Outcome } from "./outcome";
import type { SessionState } from "./state";
import type { Labels, Spec } from "./types";

/** Dusk and the stream of villagers: an overflowing gate or nightfall ends the level. */

export interface TimerDeps {
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly out: Outcome;
  readonly refresh: () => void;
  readonly changed: () => void;
}

export function createTimers({ spec, labels, state, out, refresh, changed }: TimerDeps) {
  const clock = (deltaSeconds: number) => {
    if (state.time === null) return false;
    const before = floor(state.time);
    state.time = Math.max(0, state.time - deltaSeconds);
    if (floor(state.time) !== before) refresh();
    if (state.time > 0) return false;
    out.lose(labels.loseTime);
    return true;
  };

  const arrivals = (deltaSeconds: number) => {
    if (!spec.arrive || !state.pending.length || state.phase !== "place") return;
    state.arriveIn -= deltaSeconds;
    if (state.arriveIn > 0) return;
    const [next, ...rest] = state.pending;
    Object.assign(state, { gate: [...state.gate, next], pending: rest, arriveIn: spec.arrive });
    if (spec.gateCap && state.gate.length > spec.gateCap) return out.lose(labels.loseGate);
    changed();
  };

  const tick = (deltaSeconds: number) => {
    if (state.isDone || clock(deltaSeconds)) return;
    arrivals(deltaSeconds);
  };

  return { tick };
}
