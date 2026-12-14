import { filter, last, map, range, reduce, takeWhile } from "lodash-es";
import { match } from "ts-pattern";
import type { EnmRuleId } from "@/data/schema/enumeration-lab";
import { isFunctionRule, ruleValue } from "./enm-math";

/** A turn of the roll call that the runner can reach on the visible stretch of the gallery. */
export interface BetangStop {
  n: number;
  x: number;
}

/** Tingang's run: the doors he knocks in order, and whether he then runs off into the mist for good. */
export interface BetangRun {
  stops: BetangStop[];
  runOff: boolean;
}

const MAX_TURNS = 80;

/**
 * The run under a calling order, cut to the doors dMin…dMax. A function rule is followed turn by turn until
 * it first leaves the visible stretch. Odds-then-evens knocks the odd doors, then runs right for ever;
 * the countdown never knocks at all: there is no last door to start from.
 */
export const runnerPath = (rule: EnmRuleId, dMin: number, dMax: number): BetangRun =>
  match(rule)
    .with("countdown", () => ({ stops: [], runOff: true }))
    .with("oddsEvens", () => ({
      stops: map(filter(range(1, dMax + 1), (x) => x % 2 !== 0), (x, i) => ({ n: i + 1, x })),
      runOff: true,
    }))
    .otherwise((id) => {
      if (!isFunctionRule(id)) return { stops: [], runOff: false };
      const turns = map(range(1, MAX_TURNS + 1), (n) => ({ n, x: ruleValue(id, n) }));
      return { stops: takeWhile(turns, (t) => t.x >= dMin && t.x <= dMax), runOff: false };
    });

/** One leg of the run, along the gallery from door to door (x in doors, not scene units). */
export interface BetangLeg {
  from: number;
  to: number;
  start: number;
  dur: number;
  /** The stop reached at the end, or null for the last run into the mist. */
  stop: BetangStop | null;
}

/** Seconds per leg: a base plus a little per door crossed; a pause to knock at every door. */
const LEG_BASE = 0.45;
const LEG_PER_DOOR = 0.09;
export const KNOCK = 0.4;
const RUN_OFF_DOORS = 16;
const RUN_OFF_DUR = 4.5;

/** The timeline of a run, starting at the head of the staircase (door 0). */
export function timelineOf(run: BetangRun, dMax: number): BetangLeg[] {
  const walk = reduce(
    run.stops,
    (acc, stop) => {
      const from = acc.at;
      const dur = LEG_BASE + LEG_PER_DOOR * Math.abs(stop.x - from);
      const leg: BetangLeg = { from, to: stop.x, start: acc.t, dur, stop };
      return { at: stop.x, t: acc.t + dur + KNOCK, legs: [...acc.legs, leg] };
    },
    { at: 0, t: 0.3, legs: [] as BetangLeg[] }
  );
  if (!run.runOff) return walk.legs;
  const tail: BetangLeg = { from: walk.at, to: dMax + RUN_OFF_DOORS, start: walk.t, dur: RUN_OFF_DUR, stop: null };
  return [...walk.legs, tail];
}

/** When each door is first knocked (seconds after the start), keyed by door. */
export const arrivalsOf = (legs: BetangLeg[]): Record<string, number> =>
  reduce(
    legs,
    (acc, leg) => (leg.stop && acc[String(leg.stop.x)] === undefined ? { ...acc, [String(leg.stop.x)]: leg.start + leg.dur } : acc),
    {} as Record<string, number>
  );

/** Total length of the run. */
export const runLength = (legs: BetangLeg[]) => {
  const end = last(legs);
  return end ? end.start + end.dur + KNOCK : 0;
};
