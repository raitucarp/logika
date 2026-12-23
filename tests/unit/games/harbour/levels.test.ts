import { filter, find, head, reduce, some, sortBy, times } from "lodash-es";
import { describe, expect, it } from "vitest";
import { equalDepots, activeDepots, sameSet, type DepotLike } from "@/components/games/dermaga/rules";
import type { Specification } from "@/components/games/dermaga/types";
import { advance } from "@/components/games/harbour/play/belt";
import { begin, pressBoat, pressCrate, pressWarehouse } from "@/components/games/harbour/play/controls";
import { createState, depotsOf, isBusy } from "@/components/games/harbour/play/harbour-state";
import { isHarbourSpecification } from "@/components/games/harbour/play/harbour-guards";
import type {
  HarbourCrate,
  HarbourRules,
  HarbourState,
  Transition,
} from "@/components/games/harbour/play/harbour-types";
import { andThen, settle } from "@/components/games/harbour/play/outcome";
import game from "@/data/games/ekstensionalitas.json";
import { eventsOfType, rulesOf, type Played } from "./play-fixture";

/** Frames of 1/50 s, and never longer than a slow harbour master would need. */
const FRAME = 0.02;
const LONGEST_LEVEL_SECONDS = 400;

const frontFirst = ({ x }: HarbourCrate) => -x;

/** Two active warehouses with the same set, when one is left to join. */
function twinPair(depots: readonly DepotLike[]): readonly [DepotLike, DepotLike] | null {
  const active = activeDepots(depots);
  const twinOf = (depot: DepotLike) => {
    const isTwin = (other: DepotLike) => other.index !== depot.index && sameSet(other.set, depot.set);
    return find(active, isTwin);
  };
  const hasTwin = (depot: DepotLike) => Boolean(twinOf(depot));
  const first = find(active, hasTwin);
  const second = first && twinOf(first);
  return first && second ? [first, second] : null;
}

/** A harbour master who never errs: joins twins first, then sends the front crate where it belongs. */
function act(rules: HarbourRules, state: HarbourState): Transition {
  if (state.isOver) return settle(state);
  const depots = depotsOf(rules, state);
  const twins = twinPair(depots);
  if (twins) {
    const [first, second] = twins;
    const pickFirst = (current: HarbourState) => pressWarehouse(rules, current, first.index);
    const pickSecond = (current: HarbourState) => pressWarehouse(rules, current, second.index);
    return andThen(pickFirst(state), pickSecond);
  }
  const isFree = (crate: HarbourCrate) => !isBusy(crate, state.now);
  const crate = head(sortBy(filter(state.crates, isFree), frontFirst));
  if (!crate) return settle(state);
  const target = head(equalDepots(depots, crate.items));
  const send = (current: HarbourState) =>
    target ? pressWarehouse(rules, current, target.index) : pressBoat(rules, current);
  return andThen(pressCrate(rules, state, crate.id), send);
}

const hasEnded = ({ events }: Played) => some(events, ["type", "win"]) || some(events, ["type", "lose"]);

function playThrough(rules: HarbourRules): Played {
  const step = (played: Played): Played => {
    if (hasEnded(played)) return played;
    const moved = act(rules, played.state);
    const next = advance(rules, moved.state, FRAME);
    return { state: next.state, events: [...played.events, ...moved.events, ...next.events] };
  };
  const opening = begin(rules, createState(rules));
  return reduce(times(LONGEST_LEVEL_SECONDS / FRAME), step, opening);
}

const readSpecification = (specification: unknown): Specification => {
  if (!isHarbourSpecification(specification)) throw new Error("a level lacks a harbour specification");
  return specification;
};

describe("every level of ekstensionalitas.json", () => {
  const declareLevel = ({ id, specification }: (typeof game.levels)[number], at: number) => {
    it(`${at + 1}. ${id} is won with three stars by a careful harbour master`, () => {
      const rules = rulesOf(readSpecification(specification));
      const { state, events } = playThrough(rules);
      expect(eventsOfType(events, "lose")).toEqual([]);
      expect(eventsOfType(events, "win")).toEqual([expect.objectContaining({ type: "win", stars: 3 })]);
      expect(state.mistakes).toBe(0);
      expect(state.resolved).toBe(rules.specification.crates.length);
    });
  };
  game.levels.forEach(declareLevel);
});
