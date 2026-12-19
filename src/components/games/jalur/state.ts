import { compact, includes, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import type { KeyId } from "./keypad";
import { blemishOf, pairId, parse, rowerAt } from "./rules";
import { fill } from "./text";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a seat of the window, a bank cell, a key or a page button. */
export interface Target {
  readonly slot?: number;
  readonly cell?: string;
  readonly key?: KeyId;
  readonly button?: "prev" | "next";
}

/** Seats and cells lit after a move. */
export interface Flash {
  readonly seats: number[];
  readonly cells: string[];
  readonly tone: "good" | "bad";
}

export type Phase = "naik" | "pacu" | "selesai";

export interface SessionState {
  phase: Phase;
  /** Next boarding rower. */
  item: number;
  /** Open call of the race. */
  call: number;
  /** Seat → rower boarded in this level. */
  explicit: Record<number, string>;
  /** Clans that keep boarding for ever by the skip rule (every seat of theirs is filled). */
  fullClans: number[];
  /** Every rower of every clan is seated (the race). */
  isAllFull: boolean;
  /** Seats whose rower's pair shows on the hull during the race. */
  known: number[];
  /** Bank cell → the seat number written on it. */
  cellSeat: Record<string, number>;
  /** First seat number of the window minus 1. */
  offset: number;
  typed: string;
  /** The halving work of a "who sits there?" call: the numbers so far. */
  work: number[];
  /** Seconds left before the open answer counts as slow (null: nothing timed). */
  timer: number | null;
  raceTime: number;
  progress: number;
  rival: number;
  travel: number;
  /** Rowing pace for the animation (0 idle … 1 surging). */
  beat: number;
  isRivalWarned: boolean;
  hover: Target | null;
  flash: Flash | null;
  spirit: number;
  mistakes: number;
  slow: number;
  over: number;
  isBusy: boolean;
  isDone: boolean;
}

export function createState(spec: Spec): SessionState {
  const { board, preset } = spec;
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
    spirit: spec.spirit,
    mistakes: 0,
    slow: 0,
    over: 0,
    isBusy: false,
    isDone: false,
  };
}

/** Who sits in a seat right now: a rower boarded here, or one of a clan that keeps boarding by the rule. */
export function occupant(spec: Spec, state: SessionState, seat: number): string | null {
  const { rule } = spec;
  const id = state.explicit[seat];
  if (id) return id;
  const rower = rowerAt(rule, seat);
  if (!rower) return null;
  if (state.isAllFull || (rule === "lompat" && includes(state.fullClans, rower[0]))) return pairId(...rower);
  return null;
}

/** Rowers still waiting on the bank (boarding rowers not seated yet). */
export const waiting = ({ board }: Spec, { phase, item }: SessionState) => (phase === "naik" ? (board?.rowers ?? []).slice(item) : []);

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.slot === otherTarget.slot && target.cell === otherTarget.cell && target.key === otherTarget.key && target.button === otherTarget.button;

/** The clan of a rower id. */
export const clanOf = (id: string) => parse(id)[0];

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { percent, hudBoard, hudCall, hudSpirit, hudBlemish, hudTime, seconds, hudCourse, hudRival, hudBeat } = labels;
  const { board, race } = spec;
  const blemish = blemishOf(state);
  const rowers = board?.rowers.length ?? 0;
  const calls = race?.calls.length ?? 0;
  const isRacing = state.phase !== "naik" && calls > 0;
  const timer = state.timer === null ? null : Math.ceil(state.timer);
  const pct = (p: number) => fill(percent, { p: Math.round(Math.min(1, p) * 100) });
  return compact([
    state.phase === "naik" ? { label: hudBoard, value: `${Math.min(state.item + 1, rowers)}/${rowers}` } : null,
    isRacing ? { label: hudCall, value: `${Math.min(state.call + 1, calls)}/${calls}` } : null,
    { label: hudSpirit, value: `${state.spirit}/${spec.spirit}`, tone: state.spirit <= 1 ? "bad" : "default" },
    { label: hudBlemish, value: String(blemish), tone: match(blemish)
      .returnType<"good" | "bad" | "default" | "warn" | undefined>()
      .when(() => blemish === 0, () => "good")
      .when(() => blemish <= 3, () => "warn")
      .otherwise(() => "bad") },
    isRacing ? { label: hudTime, value: fill(seconds, { t: Math.floor(state.raceTime) }), tone: state.raceTime > (race?.par ?? 0) ? "warn" : "default" } : null,
    isRacing ? { label: hudCourse, value: pct(state.progress) } : null,
    isRacing && race?.rival ? { label: hudRival, value: pct(state.rival), tone: state.rival > state.progress ? "bad" : "default" } : null,
    timer === null ? null : { label: hudBeat, value: String(timer), tone: match(timer)
      .returnType<"good" | "bad" | "default" | "warn" | undefined>()
      .when(() => timer <= 0, () => "bad")
      .when(() => timer <= 4, () => "warn")
      .otherwise(() => "default") },
  ] satisfies (HudItem | null)[]);
}
