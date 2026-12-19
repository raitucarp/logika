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
  flash: { readonly bank: BankId | "both"; readonly tone: "good" | "bad" } | null;
  isBusy: boolean;
  isDone: boolean;
}

export function createState(spec: Spec): SessionState {
  return { core: initCore(spec), stop: 0, ask: 0, moves: 0, desyncs: 0, wrong: 0, translations: 0, patience: spec.patience, hover: null, flash: null, isBusy: false, isDone: false };
}

/** 0 while sailing the route, i + 1 while question i is asked. */
export const phaseOf = ({ stops }: Spec, { stop, ask }: SessionState) => (stop < stops.length ? 0 : ask + 1);

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudAsk, hudStop, hudMoves, hudDesync, hudTranslate, hudCheck, hudPatience } = labels;
  const { slack, stops, forget } = spec;
  const isAsking = phaseOf(spec, state) > 0;
  const asks = spec.asks?.length ?? 0;
  const checked = toVerify(spec).filter((index) => state.core.used.includes(index)).length;
  const par = spec.par + (slack ?? 0);
  return compact([
    isAsking
      ? { label: hudAsk, value: `${Math.min(state.ask + 1, asks)}/${asks}` }
      : { label: hudStop, value: `${Math.min(state.stop + 1, stops.length)}/${stops.length}` },
    { label: hudMoves, value: `${state.moves}/${spec.par}`, tone: state.moves > par ? "warn" : "default" },
    { label: hudDesync, value: String(state.desyncs + state.wrong), tone: state.desyncs + state.wrong === 0 ? "good" : "warn" },
    hasPempek(spec) ? { label: hudTranslate, value: String(state.translations), tone: state.core.isTranslated ? "good" : "default" } : null,
    forget === "verify" && !state.core.isPlain ? { label: hudCheck, value: `${checked}/${toVerify(spec).length}` } : null,
    { label: hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
  ] satisfies (HudItem | null)[]);
}
