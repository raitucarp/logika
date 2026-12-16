import { compact } from "lodash-es";
import type { HudItem } from "../engine";
import { initCore, toVerify, type Core } from "./rules";
import { hasPempek } from "./text";
import type { BankId, Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export interface SessionState {
  core: Core;
  /** Index of the stop being sailed to (stops.length: the route is done). */
  stop: number;
  /** Index of the question being asked (after the route). */
  ask: number;
  moves: number;
  desyncs: number;
  wrong: number;
  translations: number;
  patience: number;
  /** Plaque id or "raft:ilir"/"raft:ulu" under the pointer. */
  hover: string | null;
  /** A raft that just refused a lever (red rope), or both rafts that just moved. */
  flash: { bank: BankId | "both"; tone: "good" | "bad" } | null;
  busy: boolean;
  done: boolean;
}

export function createState(spec: Spec): SessionState {
  return { core: initCore(spec), stop: 0, ask: 0, moves: 0, desyncs: 0, wrong: 0, translations: 0, patience: spec.patience, hover: null, flash: null, busy: false, done: false };
}

/** 0 while sailing the route, i + 1 while question i is asked. */
export const phaseOf = (spec: Spec, state: SessionState) => (state.stop < spec.stops.length ? 0 : state.ask + 1);

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const asking = phaseOf(spec, state) > 0;
  const asks = spec.asks?.length ?? 0;
  const checked = toVerify(spec).filter((i) => state.core.used.includes(i)).length;
  const par = spec.par + (spec.slack ?? 0);
  return compact([
    asking
      ? { label: labels.hudAsk, value: `${Math.min(state.ask + 1, asks)}/${asks}` }
      : { label: labels.hudStop, value: `${Math.min(state.stop + 1, spec.stops.length)}/${spec.stops.length}` },
    { label: labels.hudMoves, value: `${state.moves}/${spec.par}`, tone: state.moves > par ? "warn" : "default" },
    { label: labels.hudDesync, value: String(state.desyncs + state.wrong), tone: state.desyncs + state.wrong === 0 ? "good" : "warn" },
    hasPempek(spec) ? { label: labels.hudTranslate, value: String(state.translations), tone: state.core.translated ? "good" : "default" } : null,
    spec.forget === "verify" && !state.core.plain ? { label: labels.hudCheck, value: `${checked}/${toVerify(spec).length}` } : null,
    { label: labels.hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
  ] satisfies (HudItem | null)[]);
}
