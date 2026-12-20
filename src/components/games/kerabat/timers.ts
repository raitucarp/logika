import { floor } from "lodash-es";
import type { Outcome } from "./outcome";
import type { SessionState } from "./session-types";
import type { Labels, Specification } from "./types";

/** Dusk and the stream of villagers: an overflowing gate or nightfall ends the level. */

export interface TimerDependencies {
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly out: Outcome;
  readonly refresh: () => void;
  readonly changed: () => void;
}

export function createTimers({ specification, labels, state, out, refresh, changed }: TimerDependencies) {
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
    if (!specification.arrive || !state.pending.length || state.phase !== "place") return;
    state.arriveIn -= deltaSeconds;
    if (state.arriveIn > 0) return;
    const [next, ...rest] = state.pending;
    Object.assign(state, { gate: [...state.gate, next], pending: rest, arriveIn: specification.arrive });
    if (specification.gateCap && state.gate.length > specification.gateCap) return out.lose(labels.loseGate);
    changed();
  };

  const tick = (deltaSeconds: number) => {
    if (state.isDone || clock(deltaSeconds)) return;
    arrivals(deltaSeconds);
  };

  return { tick };
}
