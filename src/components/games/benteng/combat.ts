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

export const isAlive = (u: Unit) => u.dying < 0 && !u.gone;
const isFinite = (u: Unit) => u.kind !== "stream";

const inRange = (state: SimState, tower: Tower) =>
  filter(state.units, (u) => isAlive(u) && distance(tower.tile, state.path.at(u.s)) <= RANGE);

const loseLife = (state: SimState, unit: Unit): SimEvent => {
  const seen = compact(map(unit.seen, (id) => find(state.towers, { id })?.spec));
  const reason = explainLeak(unit, seen);
  state.lives -= 1;
  state.livesLost += 1;
  state.lastReason = reason;
  return { type: "leak", unit, reason };
};

/** Move wanderers; finite ones that reach the gate leak, serpents gnaw at it forever. */
export function moveUnits(state: SimState, dt: number): SimEvent[] {
  return flatMap(state.units, (u): SimEvent[] => {
    if (u.dying >= 0) {
      u.dying += dt;
      u.gone = u.gone || u.dying >= DIE_SECONDS;
      return [];
    }
    if (u.gone || u.heldBy !== null) return [];
    u.s = Math.min(state.path.length, u.s + u.speed * dt);
    if (u.s < state.path.length) return [];
    return match(isFinite(u))
      .with(true, () => {
        u.gone = true;
        return [loseLife(state, u)];
      })
      .with(false, () => {
        u.drain += dt;
        if (u.drain < DRAIN_SECONDS) return [];
        u.drain -= DRAIN_SECONDS;
        return [loseLife(state, u)];
      })
      .exhaustive();
  });
}

/** Note first sightings; a tower whose set lacks the wanderer shows "∉". */
const sight = (tower: Tower, near: Unit[]): SimEvent[] =>
  flatMap(filter(near, (u) => !includes(u.seen, tower.id)), (u): SimEvent[] => {
    u.seen = [...u.seen, tower.id];
    return accepts(tower.spec, u) ? [] : [{ type: "refuse", tower, unit: u }];
  });

const shoot = (state: SimState, tower: Tower, near: Unit[]): SimEvent[] => {
  if (tower.cooldown > 0) return [];
  // Rarest first: a wanderer few towers can catch outranks one any tower could take.
  const catchers = (u: Unit) => filter(state.towers, (t) => accepts(t.spec, u)).length;
  const target = maxBy(filter(near, (u) => isFinite(u) && accepts(tower.spec, u)), (u) => u.s - catchers(u) * 100);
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
  if (find(state.units, (u) => u.heldBy === tower.id && !u.gone)) return [];
  const target = find(near, (u) => u.kind === "stream" && u.heldBy === null && accepts(tower.spec, u));
  if (!target) return [];
  target.heldBy = tower.id;
  target.drain = 0;
  state.coins += state.spec.bounty;
  return [{ type: "hold", tower, unit: target }];
};

export function towersAct(state: SimState, dt: number): SimEvent[] {
  return flatMap(state.towers, (tower) => {
    tower.cooldown = Math.max(0, tower.cooldown - dt);
    const near = inRange(state, tower);
    const seen = sight(tower, near);
    const acted = match(tower.spec.kind)
      .with("stream", () => hold(state, tower, near))
      .otherwise(() => shoot(state, tower, near));
    return [...seen, ...acted];
  });
}

export const finiteLeft = (state: SimState) => filter(state.units, (u) => isFinite(u) && !u.gone).length;
