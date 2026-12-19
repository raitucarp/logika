import { filter, last, map, range, reduce, takeWhile } from "lodash-es";
import { match } from "ts-pattern";
import type { EnmRuleId } from "@/data/schema/enumeration-lab";
import { isFunctionRule, ruleValue } from "./enm-math";

/** A turn of the roll call that the runner can reach on the visible stretch of the gallery. */
export interface BetangStop {
  readonly n: number;
  readonly x: number;
}

/** Tingang's run: the doors he knocks in order, and whether he then runs off into the mist for good. */
export interface BetangRun {
  readonly stops: BetangStop[];
  readonly isRunOff: boolean;
}

const MAX_TURNS = 80;

/**
 * The run under a calling order, cut to the doors dMin…dMax. A function rule is followed turn by turn until
 * it first leaves the visible stretch. Odds-then-evens knocks the odd doors, then runs right for ever;
 * the countdown never knocks at all: there is no last door to start from.
 */
export const runnerPath = (rule: EnmRuleId, dMin: number, dMax: number): BetangRun =>
  match(rule)
    .with("countdown", () => ({ stops: [], isRunOff: true }))
    .with("oddsEvens", () => ({
      stops: map(filter(range(1, dMax + 1), (x) => x % 2 !== 0), (x, i) => ({ n: i + 1, x })),
      isRunOff: true,
    }))
    .otherwise((id) => {
      if (!isFunctionRule(id)) return { stops: [], isRunOff: false };
      const turns = map(range(1, MAX_TURNS + 1), (n) => ({ n, x: ruleValue(id, n) }));
      return { stops: takeWhile(turns, ({ x }) => x >= dMin && x <= dMax), isRunOff: false };
    });

/** One leg of the run, along the gallery from door to door (x in doors, not scene units). */
export interface BetangLeg {
  readonly from: number;
  readonly to: number;
  readonly start: number;
  readonly dur: number;
  /** The stop reached at the end, or null for the last run into the mist. */
  readonly stop: BetangStop | null;
}

/** Seconds per leg: a base plus a little per door crossed; a pause to knock at every door. */
const LEG_BASE = 0.45;
const LEG_PER_DOOR = 0.09;
export const KNOCK = 0.4;
const RUN_OFF_DOORS = 16;
const RUN_OFF_DUR = 4.5;

interface BetangWalk {
  readonly at: number;
  readonly t: number;
  readonly legs: BetangLeg[];
}

/** The timeline of a run, starting at the head of the staircase (door 0). */
export function timelineOf(run: BetangRun, dMax: number): BetangLeg[] {
  const walk = reduce<BetangStop, BetangWalk>(
    run.stops,
    ({ at, t, legs }, stop) => {
      const from = at;
      const dur = LEG_BASE + LEG_PER_DOOR * Math.abs(stop.x - from);
      const leg: BetangLeg = { from, to: stop.x, start: t, dur, stop };
      return { at: stop.x, t: t + dur + KNOCK, legs: [...legs, leg] };
    },
    { at: 0, t: 0.3, legs: [] }
  );
  if (!run.isRunOff) return walk.legs;
  const tail: BetangLeg = { from: walk.at, to: dMax + RUN_OFF_DOORS, start: walk.t, dur: RUN_OFF_DUR, stop: null };
  return [...walk.legs, tail];
}

/** When each door is first knocked (seconds after the start), keyed by door. */
export const arrivalsOf = (legs: BetangLeg[]): Record<string, number> =>
  reduce<BetangLeg, Record<string, number>>(
    legs,
    (acc, { stop, start, dur }) => (stop && acc[String(stop.x)] === undefined ? { ...acc, [String(stop.x)]: start + dur } : acc),
    {}
  );

/** Total length of the run. */
export const runLength = (legs: BetangLeg[]) => {
  const end = last(legs);
  return end ? end.start + end.dur + KNOCK : 0;
};
