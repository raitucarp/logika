import { filter, find, map, partition, reject, sample, some, times } from "lodash-es";
import { match } from "ts-pattern";
import { finiteLeft, moveUnits, towersAct } from "./combat";
import { buildPath } from "./path";
import type { Pending, SimEvent, SimState, Unit } from "./sim-types";
import type { Spec } from "./types";

/** Wave flow, building and selling around the combat rules (no rendering here). */

export const REFUND = 0.6;
const SERPENT_BEADS = 96;

export function createSim(spec: Spec): SimState {
  return {
    spec,
    path: buildPath(spec.path),
    time: 0,
    coins: spec.coins,
    lives: spec.lives,
    livesLost: 0,
    wave: 0,
    countdown: spec.prep,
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
    : times(SERPENT_BEADS, (i) => pattern[i % pattern.length]);

const makeUnit = (state: SimState, p: Pending): Unit => ({
  id: state.nextId++,
  kind: p.wave.kind,
  label: p.label,
  s: 0,
  speed: p.wave.speed,
  hp: p.wave.hp ?? 1,
  maxHp: p.wave.hp ?? 1,
  dying: -1,
  seen: [],
  heldBy: null,
  drain: 0,
  beads: p.wave.kind === "stream" ? beadsOf(p.label) : [],
  gone: false,
});

const pathClear = (state: SimState) => state.queue.length === 0 && finiteLeft(state) === 0;

function advanceWaves(state: SimState, dt: number): SimEvent[] {
  const waves = state.spec.waves;
  if (state.wave >= waves.length || !pathClear(state)) return [];
  state.countdown -= dt;
  if (state.countdown > 0) return [];
  const wave = waves[state.wave];
  state.queue = map(wave.units, (label, i) => ({ at: state.time + i * wave.gap, wave, label }));
  state.countdown = state.spec.breather;
  state.wave += 1;
  return [{ type: "wave", index: state.wave, toast: wave.toast }];
}

function spawn(state: SimState): SimEvent[] {
  const [due, later] = partition(state.queue, (p) => p.at <= state.time);
  state.queue = later;
  const fresh = map(due, (p) => makeUnit(state, p));
  state.units = [...reject(state.units, "gone"), ...fresh];
  return map(fresh, (unit): SimEvent => ({ type: "spawn", unit }));
}

function holdOut(state: SimState, dt: number): SimEvent[] {
  const allArrived = state.wave >= state.spec.waves.length && state.queue.length === 0;
  if (!allArrived || state.spec.survive === undefined) return [];
  const started = state.survive === null;
  state.survive = Math.max(0, (state.survive ?? state.spec.survive) - (started ? 0 : dt));
  return started ? [{ type: "survive" }] : [];
}

function settle(state: SimState): SimEvent[] {
  const done = state.wave >= state.spec.waves.length && pathClear(state) && (state.survive ?? 0) <= 0;
  return match({ lost: state.lives <= 0, done: done && (state.spec.survive === undefined || state.survive !== null) })
    .with({ lost: true }, () => {
      state.status = "lost";
      return [{ type: "end" as const, won: false }];
    })
    .with({ done: true }, () => {
      state.status = "won";
      return [{ type: "end" as const, won: true }];
    })
    .otherwise(() => []);
}

/** Advance the level by `dt` seconds and report what happened. */
export function step(state: SimState, dt: number): SimEvent[] {
  if (state.status !== "play") return [];
  state.time += dt;
  return [
    ...advanceWaves(state, dt),
    ...spawn(state),
    ...holdOut(state, dt),
    ...moveUnits(state, dt),
    ...towersAct(state, dt),
    ...settle(state),
  ];
}

/** Space: call the next wave now (only while the path is clear). */
export function callWave(state: SimState) {
  const ready = state.status === "play" && state.wave < state.spec.waves.length && pathClear(state);
  if (ready) state.countdown = 0;
  return ready;
}

export type BuildResult = "built" | "poor" | "occupied";

export function build(state: SimState, towerIndex: number, pad: number): BuildResult {
  const spec = state.spec.towers[towerIndex];
  const [x, z] = state.spec.pads[pad];
  return match({ occupied: some(state.towers, { pad }), poor: state.coins < spec.cost })
    .with({ occupied: true }, () => "occupied" as const)
    .with({ poor: true }, () => "poor" as const)
    .otherwise(() => {
      state.coins -= spec.cost;
      state.towers = [...state.towers, { id: state.nextId++, spec, pad, tile: { x, z }, cooldown: 0 }];
      return "built" as const;
    });
}

export const refundOf = (cost: number) => Math.floor(cost * REFUND);

/** Sell the tower on `pad`; a serpent it held swims on. Returns the refund. */
export function sell(state: SimState, pad: number): number {
  const tower = find(state.towers, { pad });
  if (!tower) return 0;
  filter(state.units, { heldBy: tower.id }).forEach((u) => {
    u.heldBy = null;
  });
  state.towers = reject(state.towers, { pad });
  const refund = refundOf(tower.spec.cost);
  state.coins += refund;
  return refund;
}
