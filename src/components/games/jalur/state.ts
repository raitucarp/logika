import { compact, constant, includes, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { blemishOf, pairId, parse, rowerAt } from "./rules";
import { fill } from "./seat-text";
import type { Labels, Specification } from "./types";
import type { SessionState, Target } from "./session-types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export function createState(specification: Specification): SessionState {
  const { board, preset } = specification;
  const isBoarding = (board?.rowers.length ?? 0) > 0;
  return {
    phase: isBoarding ? "naik" : "pacu",
    item: 0,
    call: 0,
    explicit: {},
    fullClans: uniq(preset ?? []),
    isAllFull: !isBoarding,
    known: [],
    cellSeat: {},
    offset: 0,
    typed: "",
    work: [],
    timer: null,
    raceTime: 0,
    progress: 0,
    rival: 0,
    travel: 0,
    beat: 0,
    isRivalWarned: false,
    hover: null,
    flash: null,
    spirit: specification.spirit,
    mistakes: 0,
    slow: 0,
    over: 0,
    isBusy: false,
    isDone: false,
  };
}

/** Who sits in a seat right now: a rower boarded here, or one of a clan that keeps boarding by the rule. */
export function occupant(specification: Specification, state: SessionState, seat: number): string | null {
  const { rule } = specification;
  const id = state.explicit[seat];
  if (id) return id;
  const rower = rowerAt(rule, seat);
  if (!rower) return null;
  if (state.isAllFull || (rule === "lompat" && includes(state.fullClans, rower[0]))) return pairId(...rower);
  return null;
}

/** Rowers still waiting on the bank (boarding rowers not seated yet). */
export const waiting = ({ board }: Specification, { phase, item }: SessionState) =>
  phase === "naik" ? (board?.rowers ?? []).slice(item) : [];

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.slot === otherTarget.slot &&
  target.cell === otherTarget.cell &&
  target.key === otherTarget.key &&
  target.button === otherTarget.button;

/** The clan of a rower id. */
export const clanOf = (id: string) => parse(id)[0];

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { percent, hudBoard, hudCall, hudSpirit, hudBlemish, hudTime, seconds, hudCourse, hudRival, hudBeat } = labels;
  const { board, race } = specification;
  const blemish = blemishOf(state);
  const rowers = board?.rowers.length ?? 0;
  const calls = race?.calls.length ?? 0;
  const isRacing = state.phase !== "naik" && calls > 0;
  const timer = state.timer === null ? null : Math.ceil(state.timer);
  const otherPercent = (fraction: number) => fill(percent, { p: Math.round(Math.min(1, fraction) * 100) });
  return compact([
    state.phase === "naik" ? { label: hudBoard, value: `${Math.min(state.item + 1, rowers)}/${rowers}` } : null,
    isRacing ? { label: hudCall, value: `${Math.min(state.call + 1, calls)}/${calls}` } : null,
    { label: hudSpirit, value: `${state.spirit}/${specification.spirit}`, tone: state.spirit <= 1 ? "bad" : "default" },
    {
      label: hudBlemish,
      value: String(blemish),
      tone: match(blemish)
        .returnType<"good" | "bad" | "default" | "warn" | undefined>()
        .when(constant(blemish === 0), constant("good"))
        .when(constant(blemish <= 3), constant("warn"))
        .otherwise(constant("bad")),
    },
    isRacing
      ? {
          label: hudTime,
          value: fill(seconds, { t: Math.floor(state.raceTime) }),
          tone: state.raceTime > (race?.targetSeconds ?? 0) ? "warn" : "default",
        }
      : null,
    isRacing ? { label: hudCourse, value: otherPercent(state.progress) } : null,
    isRacing && race?.rival
      ? { label: hudRival, value: otherPercent(state.rival), tone: state.rival > state.progress ? "bad" : "default" }
      : null,
    timer === null
      ? null
      : {
          label: hudBeat,
          value: String(timer),
          tone: match(timer)
            .returnType<"good" | "bad" | "default" | "warn" | undefined>()
            .when(constant(timer <= 0), constant("bad"))
            .when(constant(timer <= 4), constant("warn"))
            .otherwise(constant("default")),
        },
  ] satisfies (HudItem | null)[]);
}
