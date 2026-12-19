import { map, partition, reject, sample, times } from "lodash-es";
import { match } from "ts-pattern";
import { finiteLeft, moveUnits, towersAct } from "./combat";
import { buildPath } from "./path";
import type { Pending, SimEvent, SimState, Unit } from "./sim-types";
import type { Spec } from "./types";

/** Wave flow around the combat rules (no rendering here). */

const SERPENT_BEADS = 96;

export function createSim(spec: Spec): SimState {
  const { path, prep } = spec;
  return {
    spec,
    path: buildPath(path),
    time: 0,
    coins: spec.coins,
    lives: spec.lives,
    livesLost: 0,
    wave: 0,
    countdown: prep,
    queue: [],
    units: [],
    towers: [],
    nextId: 1,
    survive: null,
    status: "play",
    lastReason: null,
  };
}

/** The first beads a₁ a₂ a₃ … of an infinite sequence ("01" repeats, "?01" is random). */
const beadsOf = (pattern: string) =>
  pattern.startsWith("?")
    ? times(SERPENT_BEADS, () => sample([...pattern.slice(1)]) ?? "0")
    : times(SERPENT_BEADS, (index) => pattern[index % pattern.length]);

const makeUnit = (state: SimState, { wave, label }: Pending): Unit => ({
  id: state.nextId++,
  kind: wave.kind,
  label,
  s: 0,
  speed: wave.speed,
  hp: wave.hp ?? 1,
  maxHp: wave.hp ?? 1,
  dying: -1,
  seen: [],
  heldBy: null,
  drain: 0,
  beads: wave.kind === "stream" ? beadsOf(label) : [],
  isGone: false,
});

const pathClear = (state: SimState) => state.queue.length === 0 && finiteLeft(state) === 0;

function advanceWaves(state: SimState, deltaSeconds: number): SimEvent[] {
  const { spec } = state;
  const { waves } = spec;
  if (state.wave >= waves.length || !pathClear(state)) return [];
  state.countdown -= deltaSeconds;
  if (state.countdown > 0) return [];
  const wave = waves[state.wave];
  state.queue = map(wave.units, (label, index) => ({ at: state.time + index * wave.gap, wave, label }));
  state.countdown = spec.breather;
  state.wave += 1;
  return [{ type: "wave", index: state.wave, toast: wave.toast }];
}

function spawn(state: SimState): SimEvent[] {
  const [due, later] = partition(state.queue, ({ at }) => at <= state.time);
  state.queue = later;
  const fresh = map(due, (pending) => makeUnit(state, pending));
  state.units = [...reject(state.units, "isGone"), ...fresh];
  return map(fresh, (unit): SimEvent => ({ type: "spawn", unit }));
}

function holdOut(state: SimState, deltaSeconds: number): SimEvent[] {
  const { spec } = state;
  const hasAllArrived = state.wave >= spec.waves.length && state.queue.length === 0;
  if (!hasAllArrived || spec.survive === undefined) return [];
  const hasStarted = state.survive === null;
  state.survive = Math.max(0, (state.survive ?? spec.survive) - (hasStarted ? 0 : deltaSeconds));
  return hasStarted ? [{ type: "survive" }] : [];
}

function settle(state: SimState): SimEvent[] {
  const { spec } = state;
  const isDone = state.wave >= spec.waves.length && pathClear(state) && (state.survive ?? 0) <= 0;
  return match({ isLost: state.lives <= 0, isDone: isDone && (spec.survive === undefined || state.survive !== null) })
    .with({ isLost: true }, () => {
      state.status = "lost";
      return [{ type: "end" as const, isWon: false }];
    })
    .with({ isDone: true }, () => {
      state.status = "won";
      return [{ type: "end" as const, isWon: true }];
    })
    .otherwise(() => []);
}

/** Advance the level by `dt` seconds and report what happened. */
export function step(state: SimState, deltaSeconds: number): SimEvent[] {
  if (state.status !== "play") return [];
  state.time += deltaSeconds;
  return [
    ...advanceWaves(state, deltaSeconds),
    ...spawn(state),
    ...holdOut(state, deltaSeconds),
    ...moveUnits(state, deltaSeconds),
    ...towersAct(state, deltaSeconds),
    ...settle(state),
  ];
}

/** Space: call the next wave now (only while the path is clear). */
export function callWave(state: SimState) {
  const isReady = state.status === "play" && state.wave < state.spec.waves.length && pathClear(state);
  if (isReady) state.countdown = 0;
  return isReady;
}
