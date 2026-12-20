import { compact, filter, find, flatMap, includes, map, maxBy } from "lodash-es";
import { match } from "ts-pattern";
import { distance } from "./path";
import { accepts, explainLeak } from "./rules";
import type { SimulationEvent, SimulationState, Tower, Unit } from "./simulation-types";

/** Tower range in tiles, reload time, capture fade, and how often a serpent bites the gate. */
export const RANGE = 1.5;
export const COOLDOWN = 0.8;
export const DIE_SECONDS = 0.25;
export const DRAIN_SECONDS = 3;

export const isAlive = ({ dying, isGone }: Unit) => dying < 0 && !isGone;
const isCountable = ({ kind }: Unit) => kind !== "stream";

const inRange = (state: SimulationState, { tile }: Tower) => {
  const isAliveUnitAndDistanceBelowRange = (unit: Unit) =>
    isAlive(unit) && distance(tile, state.path.at(unit.distance)) <= RANGE;
  return filter(state.units, isAliveUnitAndDistanceBelowRange);
};

const loseLife = (state: SimulationState, unit: Unit): SimulationEvent => {
  const readSpecification = (id: number) => find(state.towers, { id })?.specification;
  const seen = compact(map(unit.seen, readSpecification));
  const reason = explainLeak(unit, seen);
  state.lives -= 1;
  state.livesLost += 1;
  state.lastReason = reason;
  return { type: "leak", unit, reason };
};

/** Move wanderers; finite ones that reach the gate leak, serpents gnaw at it forever. */
export function moveUnits(state: SimulationState, deltaSeconds: number): SimulationEvent[] {
  const { path } = state;
  const createMoveUnit = (unit: Unit): SimulationEvent[] => {
    if (unit.dying >= 0) {
      unit.dying += deltaSeconds;
      unit.isGone = unit.isGone || unit.dying >= DIE_SECONDS;
      return [];
    }
    if (unit.isGone || unit.heldBy !== null) return [];
    unit.distance = Math.min(path.length, unit.distance + unit.speed * deltaSeconds);
    if (unit.distance < path.length) return [];
    const whenFiniteLeaks = () => {
      unit.isGone = true;
      return [loseLife(state, unit)];
    };
    const whenSerpentGnaws = () => {
      unit.drain += deltaSeconds;
      if (unit.drain < DRAIN_SECONDS) return [];
      unit.drain -= DRAIN_SECONDS;
      return [loseLife(state, unit)];
    };
    return match(isCountable(unit)).with(true, whenFiniteLeaks).with(false, whenSerpentGnaws).exhaustive();
  };
  return flatMap(state.units, createMoveUnit);
}

/** Note first sightings; a tower whose set lacks the wanderer shows "∉". */
const sight = (tower: Tower, near: Unit[]): SimulationEvent[] => {
  const isUnseenByTower = ({ seen }: Unit) => !includes(seen, tower.id);
  const noteFirstSighting = (unit: Unit): SimulationEvent[] => {
    unit.seen = [...unit.seen, tower.id];
    return accepts(tower.specification, unit) ? [] : [{ type: "refuse", tower, unit }];
  };
  return flatMap(filter(near, isUnseenByTower), noteFirstSighting);
};

const shoot = (state: SimulationState, tower: Tower, near: Unit[]): SimulationEvent[] => {
  if (tower.cooldown > 0) return [];
  // Rarest first: a wanderer few towers can catch outranks one any tower could take.
  const catchers = (unit: Unit) => {
    const canTowerCatch = ({ specification }: Tower) => accepts(specification, unit);
    return filter(state.towers, canTowerCatch).length;
  };
  const isShootable = (unit: Unit) => isCountable(unit) && accepts(tower.specification, unit);
  const measureTargetPriority = (unit: Unit) => unit.distance - catchers(unit) * 100;
  const target = maxBy(filter(near, isShootable), measureTargetPriority);
  if (!target) return [];
  tower.cooldown = COOLDOWN;
  target.health -= 1;
  const fired: SimulationEvent = { type: "fire", tower, unit: target };
  if (target.health > 0) return [fired];
  target.dying = 0;
  state.coins += state.specification.bounty;
  return [fired, { type: "kill", unit: target, bounty: state.specification.bounty }];
};

/** A net holds at most one infinite sequence whose letters all belong to its alphabet. */
const hold = (state: SimulationState, tower: Tower, near: Unit[]): SimulationEvent[] => {
  const { id, specification } = tower;
  const isHeldByTower = ({ heldBy, isGone }: Unit) => heldBy === id && !isGone;
  if (find(state.units, isHeldByTower)) return [];
  const isCatchableStream = (unit: Unit) =>
    unit.kind === "stream" && unit.heldBy === null && accepts(specification, unit);
  const target = find(near, isCatchableStream);
  if (!target) return [];
  target.heldBy = id;
  target.drain = 0;
  state.coins += state.specification.bounty;
  return [{ type: "hold", tower, unit: target }];
};

export function towersAction(state: SimulationState, deltaSeconds: number): SimulationEvent[] {
  const actWithTower = (tower: Tower) => {
    tower.cooldown = Math.max(0, tower.cooldown - deltaSeconds);
    const near = inRange(state, tower);
    const seen = sight(tower, near);
    const whenStream = () => hold(state, tower, near);
    const otherwiseActed = () => shoot(state, tower, near);
    const acted = match(tower.specification.kind).with("stream", whenStream).otherwise(otherwiseActed);
    return [...seen, ...acted];
  };
  return flatMap(state.towers, actWithTower);
}

export const finiteLeft = (state: SimulationState) => {
  const isFiniteUnitLeft = (unit: Unit) => isCountable(unit) && !unit.isGone;
  return filter(state.units, isFiniteUnitLeft).length;
};
