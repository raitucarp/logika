import { filter, last, map, range, reduce, takeWhile } from "lodash-es";
import { match } from "ts-pattern";
import type { EnumerationRuleId } from "@/data/schema/enumeration-lab";
import { isFunctionRule, ruleValue } from "./enumeration-math";

type OtherwiseFollowRuleInput = "shift" | "odd" | "identity" | "double" | "square" | "hop" | "twice";

interface IsVisibleStopInput {
  x: number;
}

/** A turn of the roll call that the runner can reach on the visible stretch of the gallery. */
export interface BetangStop {
  readonly turn: number;
  readonly x: number;
}

/** Tingang's run: the doors he knocks in order, and whether he then runs off into the mist for good. */
export interface BetangRun {
  readonly stops: BetangStop[];
  readonly isRunOff: boolean;
}

const MAX_TURNS = 80;

const whenCountdown = () => ({ stops: [], isRunOff: true });
const isNotZero = (x: number) => x % 2 !== 0;
const createOddStop = (x: number, index: number) => ({ turn: index + 1, x });

/**
 * The run under a calling order, cut to the doors dMin…dMax. A function rule is followed turn by turn until
 * it first leaves the visible stretch. Odds-then-evens knocks the odd doors, then runs right for ever;
 * the countdown never knocks at all: there is no last door to start from.
 */
export const runnerPath = (rule: EnumerationRuleId, lowestDoor: number, highestDoor: number): BetangRun => {
  const whenOddsEvens = () => ({
    stops: map(filter(range(1, highestDoor + 1), isNotZero), createOddStop),
    isRunOff: true,
  });
  const otherwiseFollowRule = (id: OtherwiseFollowRuleInput) => {
    if (!isFunctionRule(id)) return { stops: [], isRunOff: false };
    const createTurnStop = (maxTurnIndex: number) => ({ turn: maxTurnIndex, x: ruleValue(id, maxTurnIndex) });
    const turns = map(range(1, MAX_TURNS + 1), createTurnStop);
    const isVisibleStop = ({ x }: IsVisibleStopInput) => x >= lowestDoor && x <= highestDoor;
    return { stops: takeWhile(turns, isVisibleStop), isRunOff: false };
  };
  return match(rule).with("countdown", whenCountdown).with("oddsEvens", whenOddsEvens).otherwise(otherwiseFollowRule);
};

/** One leg of the run, along the gallery from door to door (x in doors, not scene units). */
export interface BetangLeg {
  readonly from: number;
  readonly to: number;
  readonly start: number;
  readonly duration: number;
  /** The stop reached at the end, or null for the last run into the mist. */
  readonly stop: BetangStop | null;
}

/** Seconds per leg: a base plus a little per door crossed; a pause to knock at every door. */
const LEG_BASE = 0.45;
const LEG_PER_DOOR = 0.09;
export const KNOCK = 0.4;
const RUN_OFF_DOORS = 16;
const RUN_OFF_DURATION = 4.5;

interface BetangWalk {
  readonly at: number;
  readonly elapsed: number;
  readonly legs: BetangLeg[];
}

const appendTimedLeg = ({ at, elapsed, legs }: BetangWalk, stop: BetangStop) => {
  const from = at;
  const duration = LEG_BASE + LEG_PER_DOOR * Math.abs(stop.x - from);
  const leg: BetangLeg = { from, to: stop.x, start: elapsed, duration, stop };
  return { at: stop.x, elapsed: elapsed + duration + KNOCK, legs: [...legs, leg] };
};

/** The timeline of a run, starting at the head of the staircase (door 0). */
export function timelineOf(run: BetangRun, highestDoor: number): BetangLeg[] {
  const walk = reduce<BetangStop, BetangWalk>(run.stops, appendTimedLeg, { at: 0, elapsed: 0.3, legs: [] });
  if (!run.isRunOff) return walk.legs;
  const tail: BetangLeg = {
    from: walk.at,
    to: highestDoor + RUN_OFF_DOORS,
    start: walk.elapsed,
    duration: RUN_OFF_DURATION,
    stop: null,
  };
  return [...walk.legs, tail];
}

const recordFirstArrival = (accumulator: Record<string, number>, { stop, start, duration }: BetangLeg) =>
  stop && accumulator[String(stop.x)] === undefined
    ? { ...accumulator, [String(stop.x)]: start + duration }
    : accumulator;

/** When each door is first knocked (seconds after the start), keyed by door. */
export const arrivalsOf = (legs: BetangLeg[]): Record<string, number> =>
  reduce<BetangLeg, Record<string, number>>(legs, recordFirstArrival, {});

/** Total length of the run. */
export const runLength = (legs: BetangLeg[]) => {
  const end = last(legs);
  return end ? end.start + end.duration + KNOCK : 0;
};
