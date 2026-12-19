import { compact, filter, find, flatMap, includes, map, maxBy } from "lodash-es";
import { match } from "ts-pattern";
import { distance } from "./path";
import { accepts, explainLeak } from "./rules";
import type { SimEvent, SimState, Tower, Unit } from "./sim-types";

/** Tower range in tiles, reload time, capture fade, and how often a serpent bites the gate. */
export const RANGE = 1.5;
export const COOLDOWN = 0.8;
export const DIE_SECONDS = 0.25;
export const DRAIN_SECONDS = 3;

export const isAlive = ({ dying, isGone }: Unit) => dying < 0 && !isGone;
const isCountable = ({ kind }: Unit) => kind !== "stream";

const inRange = (state: SimState, { tile }: Tower) =>
  filter(state.units, (unit) => isAlive(unit) && distance(tile, state.path.at(unit.s)) <= RANGE);

const loseLife = (state: SimState, unit: Unit): SimEvent => {
  const seen = compact(map(unit.seen, (id) => find(state.towers, { id })?.spec));
  const reason = explainLeak(unit, seen);
  state.lives -= 1;
  state.livesLost += 1;
  state.lastReason = reason;
  return { type: "leak", unit, reason };
};

/** Move wanderers; finite ones that reach the gate leak, serpents gnaw at it forever. */
export function moveUnits(state: SimState, deltaSeconds: number): SimEvent[] {
  const { path } = state;
  return flatMap(state.units, (unit): SimEvent[] => {
    if (unit.dying >= 0) {
      unit.dying += deltaSeconds;
      unit.isGone = unit.isGone || unit.dying >= DIE_SECONDS;
      return [];
    }
    if (unit.isGone || unit.heldBy !== null) return [];
    unit.s = Math.min(path.length, unit.s + unit.speed * deltaSeconds);
    if (unit.s < path.length) return [];
    return match(isCountable(unit))
      .with(true, () => {
        unit.isGone = true;
        return [loseLife(state, unit)];
      })
      .with(false, () => {
        unit.drain += deltaSeconds;
        if (unit.drain < DRAIN_SECONDS) return [];
        unit.drain -= DRAIN_SECONDS;
        return [loseLife(state, unit)];
      })
      .exhaustive();
  });
}

/** Note first sightings; a tower whose set lacks the wanderer shows "∉". */
const sight = (tower: Tower, near: Unit[]): SimEvent[] =>
  flatMap(filter(near, ({ seen }) => !includes(seen, tower.id)), (unit): SimEvent[] => {
    unit.seen = [...unit.seen, tower.id];
    return accepts(tower.spec, unit) ? [] : [{ type: "refuse", tower, unit }];
  });

const shoot = (state: SimState, tower: Tower, near: Unit[]): SimEvent[] => {
  if (tower.cooldown > 0) return [];
  // Rarest first: a wanderer few towers can catch outranks one any tower could take.
  const catchers = (unit: Unit) => filter(state.towers, ({ spec }) => accepts(spec, unit)).length;
  const target = maxBy(filter(near, (unit) => isCountable(unit) && accepts(tower.spec, unit)), (unit) => unit.s - catchers(unit) * 100);
  if (!target) return [];
  tower.cooldown = COOLDOWN;
  target.hp -= 1;
  const fired: SimEvent = { type: "fire", tower, unit: target };
  if (target.hp > 0) return [fired];
  target.dying = 0;
  state.coins += state.spec.bounty;
  return [fired, { type: "kill", unit: target, bounty: state.spec.bounty }];
};

/** A net holds at most one infinite sequence whose letters all belong to its alphabet. */
const hold = (state: SimState, tower: Tower, near: Unit[]): SimEvent[] => {
  const { id, spec } = tower;
  if (find(state.units, ({ heldBy, isGone }) => heldBy === id && !isGone)) return [];
  const target = find(near, (unit) => unit.kind === "stream" && unit.heldBy === null && accepts(spec, unit));
  if (!target) return [];
  target.heldBy = id;
  target.drain = 0;
  state.coins += state.spec.bounty;
  return [{ type: "hold", tower, unit: target }];
};

export function towersAct(state: SimState, deltaSeconds: number): SimEvent[] {
  return flatMap(state.towers, (tower) => {
    tower.cooldown = Math.max(0, tower.cooldown - deltaSeconds);
    const near = inRange(state, tower);
    const seen = sight(tower, near);
    const acted = match(tower.spec.kind)
      .with("stream", () => hold(state, tower, near))
      .otherwise(() => shoot(state, tower, near));
    return [...seen, ...acted];
  });
}

export const finiteLeft = (state: SimState) => filter(state.units, (unit) => isCountable(unit) && !unit.isGone).length;
