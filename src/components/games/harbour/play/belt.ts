import { every, filter, floor, map, reduce, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { isBusy } from "./harbour-state";
import { BELT_GAP, LANE, QUEUE, TIMING } from "./harbour-types";
import type { Departure, HarbourCrate, HarbourRules, HarbourState, Mark, Transition } from "./harbour-types";
import { announce, change, checkEnd, mark, mistake, settle, andThen, toast, withHud } from "./outcome";

/** A calm queue pulls each crate toward its slot at this rate per second. */
const QUEUE_PULL = 2.6;

const remainingOf = ({ specification }: HarbourRules, { spawned }: HarbourState) =>
  specification.crates.length - spawned;

/** Where the crate in a slot of the calm queue waits, counted back from the front of the belt. */
export const slotX = (slot: number) => QUEUE.front - slot * QUEUE.gap;

/** Room on the belt: a calm queue holds a few crates; a moving belt needs a gap at its start. */
export function hasRoom({ specification }: HarbourRules, { crates, now }: HarbourState) {
  const hasClearedStart = (crate: HarbourCrate) => !isBusy(crate, now) && crate.x > LANE.start + BELT_GAP;
  return specification.belt > 0 ? every(crates, hasClearedStart) : crates.length < QUEUE.capacity;
}

/** The next crate comes off the boat and hops onto the start of the belt. */
function spawn({ specification }: HarbourRules, state: HarbourState): HarbourState {
  const { spawned, now, crates } = state;
  const crate: HarbourCrate = {
    id: spawned,
    items: specification.crates[spawned],
    x: LANE.start,
    arrivedAt: now,
    busyUntil: now + TIMING.hop,
    bump: null,
  };
  return { ...state, crates: [...crates, crate], spawned: spawned + 1, clock: 0 };
}

/** Space, or the boat clicked with no crate chosen: the next crate now, so quick players finish sooner. */
export function callNext(rules: HarbourRules, state: HarbourState): Transition {
  if (remainingOf(rules, state) <= 0) return announce(settle(state), toast(rules.labels.callEmpty, "info"));
  return settle(hasRoom(rules, state) ? spawn(rules, state) : state);
}

/** Takes a crate off the belt, letting go of it if it was chosen. */
export const takeCrate = (state: HarbourState, crate: HarbourCrate): HarbourState => {
  const isOther = (candidate: HarbourCrate) => candidate !== crate;
  const selected = state.selected === crate.id ? null : state.selected;
  return { ...state, crates: filter(state.crates, isOther), selected };
};

/** Sends a crate away and counts it as handled; the scene flies it to where it goes. */
export function depart(state: HarbourState, crate: HarbourCrate, kind: Departure["kind"], index: number) {
  const departure: Departure = { crate, kind, index, at: state.now };
  const taken = takeCrate(state, crate);
  return { ...taken, resolved: taken.resolved + 1, departures: [...taken.departures, departure] };
}

/** A crate that runs off the end of a moving belt falls into the sea: a lost crate costs a life. */
function splash(rules: HarbourRules, transition: Transition, crate: HarbourCrate): Transition {
  const sink = (state: HarbourState) =>
    mistake(rules, settle(depart(state, crate, "sea", -1)), rules.labels.lost, { kind: "belt", x: crate.x });
  return withHud(rules, andThen(transition, sink));
}

/** A moving belt carries every crate that is not hopping or bouncing; one past the end falls off. */
function ride(rules: HarbourRules, transition: Transition, seconds: number): Transition {
  const { state } = transition;
  const carry = (crate: HarbourCrate) =>
    isBusy(crate, state.now) ? crate : { ...crate, x: crate.x + rules.specification.belt * seconds };
  const carried = map(state.crates, carry);
  const isPastEnd = (crate: HarbourCrate) => !isBusy(crate, state.now) && crate.x > LANE.end;
  const fallen = filter(carried, isPastEnd);
  const splashFallen = (current: Transition, crate: HarbourCrate) => splash(rules, current, crate);
  return reduce(fallen, splashFallen, change(transition, { crates: carried }));
}

/** A calm queue: crates wait in slots from the front of the belt and close up when one leaves. */
function queue({ state, events }: Transition, seconds: number): Transition {
  const pull = Math.min(1, seconds * QUEUE_PULL);
  const closeUp = (crate: HarbourCrate, slot: number) =>
    isBusy(crate, state.now) ? crate : { ...crate, x: crate.x + (slotX(slot) - crate.x) * pull };
  return { state: { ...state, crates: map(sortBy(state.crates, "id"), closeUp) }, events };
}

/** One frame of play: the clock, the belt, and the next arrival when it is due and there is room. */
function play(rules: HarbourRules, transition: Transition, seconds: number): Transition {
  const { specification } = rules;
  const { state } = transition;
  const timed = change(transition, { time: state.time + seconds, clock: state.clock + seconds });
  const moved = specification.belt > 0 ? ride(rules, timed, seconds) : queue(timed, seconds);
  const { state: movedState } = moved;
  const due = specification.belt > 0 ? specification.every : QUEUE.delay;
  const isDue = movedState.clock >= due && remainingOf(rules, movedState) > 0 && hasRoom(rules, movedState);
  const arrived = isDue ? change(moved, spawn(rules, movedState)) : moved;
  const isNewSecond = floor(arrived.state.time) !== floor(state.time);
  return isNewSecond ? withHud(rules, arrived) : arrived;
}

const durationOf = ({ kind }: Departure) => (kind === "sea" ? TIMING.splash : TIMING.flight);

/** A departure that has landed leaves its mark, and the level may end with it. */
function land(rules: HarbourRules, transition: Transition, departure: Departure): Transition {
  const { departures } = transition.state;
  const isOther = (candidate: Departure) => candidate !== departure;
  const left = change(transition, { departures: filter(departures, isOther) });
  const whenWarehouse = ({ index }: Departure) => mark(left, "gain", { kind: "warehouse", index });
  const whenBoat = () => mark(left, "return", { kind: "boat" });
  const whenSea = ({ crate }: Departure) => mark(left, "splash", { kind: "belt", x: crate.x });
  const marked = match(departure)
    .with({ kind: "warehouse" }, whenWarehouse)
    .with({ kind: "boat" }, whenBoat)
    .with({ kind: "sea" }, whenSea)
    .exhaustive();
  return checkEnd(rules, marked);
}

/** Moves the harbour on by one frame. */
export function advance(rules: HarbourRules, state: HarbourState, deltaSeconds: number): Transition {
  const seconds = Math.min(deltaSeconds, TIMING.longestFrame);
  const now = state.now + seconds;
  const hasLanded = (departure: Departure) => now >= departure.at + durationOf(departure);
  const landOne = (current: Transition, departure: Departure) => land(rules, current, departure);
  const landed = reduce(filter(state.departures, hasLanded), landOne, settle({ ...state, now }));
  const played = landed.state.isOver ? landed : play(rules, landed, seconds);
  const isMarkFresh = ({ at }: Mark) => now - at < TIMING.mark;
  const kept = change(played, { marks: filter(played.state.marks, isMarkFresh) });
  const { pendingWin } = kept.state;
  if (!pendingWin || now < pendingWin.at) return kept;
  const { stars, note } = pendingWin;
  return announce(change(kept, { pendingWin: null }), { type: "win", stars, note });
}
