import { map, partition, reject, sample, times } from "lodash-es";
import { match } from "ts-pattern";
import { finiteLeft, moveUnits, towersAction } from "./combat";
import { buildPath } from "./path";
import type { Pending, SimulationEvent, SimulationState, Unit } from "./simulation-types";
import type { Specification } from "./types";

/** Wave flow around the combat rules (no rendering here). */

const SERPENT_BEADS = 96;

export function createSimilarity(specification: Specification): SimulationState {
  const { path, preparation } = specification;
  return {
    specification,
    path: buildPath(path),
    time: 0,
    coins: specification.coins,
    lives: specification.lives,
    livesLost: 0,
    wave: 0,
    countdown: preparation,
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
const beadsOf = (pattern: string) => {
  const sampleRandomLetter = () => sample([...pattern.slice(1)]) ?? "0";
  const repeatPatternLetter = (index: number) => pattern[index % pattern.length];
  return pattern.startsWith("?") ? times(SERPENT_BEADS, sampleRandomLetter) : times(SERPENT_BEADS, repeatPatternLetter);
};

const makeUnit = (state: SimulationState, { wave, label }: Pending): Unit => ({
  id: state.nextId++,
  kind: wave.kind,
  label,
  distance: 0,
  speed: wave.speed,
  health: wave.health ?? 1,
  maxHealth: wave.health ?? 1,
  dying: -1,
  seen: [],
  heldBy: null,
  drain: 0,
  beads: wave.kind === "stream" ? beadsOf(label) : [],
  isGone: false,
});

const pathClear = (state: SimulationState) => state.queue.length === 0 && finiteLeft(state) === 0;

function advanceWaves(state: SimulationState, deltaSeconds: number): SimulationEvent[] {
  const { specification } = state;
  const { waves } = specification;
  if (state.wave >= waves.length || !pathClear(state)) return [];
  state.countdown -= deltaSeconds;
  if (state.countdown > 0) return [];
  const wave = waves[state.wave];
  const scheduleWanderer = (label: string, index: number) => ({ at: state.time + index * wave.gap, wave, label });
  state.queue = map(wave.units, scheduleWanderer);
  state.countdown = specification.breather;
  state.wave += 1;
  return [{ type: "wave", index: state.wave, toast: wave.toast }];
}

function spawn(state: SimulationState): SimulationEvent[] {
  const isDueToSpawn = ({ at }: Pending) => at <= state.time;
  const [due, later] = partition(state.queue, isDueToSpawn);
  state.queue = later;
  const makeUnitPending = (pending: Pending) => makeUnit(state, pending);
  const fresh = map(due, makeUnitPending);
  state.units = [...reject(state.units, "isGone"), ...fresh];
  const createSpawnEvent = (unit: Unit): SimulationEvent => ({ type: "spawn", unit });
  return map(fresh, createSpawnEvent);
}

function holdOut(state: SimulationState, deltaSeconds: number): SimulationEvent[] {
  const { specification } = state;
  const hasAllArrived = state.wave >= specification.waves.length && state.queue.length === 0;
  if (!hasAllArrived || specification.survive === undefined) return [];
  const hasStarted = state.survive === null;
  state.survive = Math.max(0, (state.survive ?? specification.survive) - (hasStarted ? 0 : deltaSeconds));
  return hasStarted ? [{ type: "survive" }] : [];
}

const otherwiseNoEvents = () => [];

function settle(state: SimulationState): SimulationEvent[] {
  const { specification } = state;
  const isDone = state.wave >= specification.waves.length && pathClear(state) && (state.survive ?? 0) <= 0;
  const whenLost = () => {
    state.status = "lost";
    return [{ type: "end" as const, isWon: false }];
  };
  const whenDone = () => {
    state.status = "won";
    return [{ type: "end" as const, isWon: true }];
  };
  return match({
    isLost: state.lives <= 0,
    isDone: isDone && (specification.survive === undefined || state.survive !== null),
  })
    .with({ isLost: true }, whenLost)
    .with({ isDone: true }, whenDone)
    .otherwise(otherwiseNoEvents);
}

/** Advance the level by `dt` seconds and report what happened. */
export function step(state: SimulationState, deltaSeconds: number): SimulationEvent[] {
  if (state.status !== "play") return [];
  state.time += deltaSeconds;
  return [
    ...advanceWaves(state, deltaSeconds),
    ...spawn(state),
    ...holdOut(state, deltaSeconds),
    ...moveUnits(state, deltaSeconds),
    ...towersAction(state, deltaSeconds),
    ...settle(state),
  ];
}

/** Space: call the next wave now (only while the path is clear). */
export function callWave(state: SimulationState) {
  const isReady = state.status === "play" && state.wave < state.specification.waves.length && pathClear(state);
  if (isReady) state.countdown = 0;
  return isReady;
}
