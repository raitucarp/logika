import { compact } from "lodash-es";
import type { HudItem } from "../engine";
import { toVerify } from "./rules";
import { initialCore, type Core } from "./core";
import { hasPempek } from "./text";
import type { BankId, Labels, Specification } from "./types";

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

export function createState(specification: Specification): SessionState {
  return {
    core: initialCore(specification),
    stop: 0,
    ask: 0,
    moves: 0,
    desyncs: 0,
    wrong: 0,
    translations: 0,
    patience: specification.patience,
    hover: null,
    flash: null,
    isBusy: false,
    isDone: false,
  };
}

/** 0 while sailing the route, i + 1 while question i is asked. */
export const phaseOf = ({ stops }: Specification, { stop, ask }: SessionState) => (stop < stops.length ? 0 : ask + 1);

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudAsk, hudStop, hudMoves, hudDesync, hudTranslate, hudCheck, hudPatience } = labels;
  const { slack, stops, forget } = specification;
  const isAsking = phaseOf(specification, state) > 0;
  const asks = specification.asks?.length ?? 0;
  const isInUsed = (index: number) => state.core.used.includes(index);
  const checked = toVerify(specification).filter(isInUsed).length;
  const parent = specification.targetMoves + (slack ?? 0);
  return compact([
    isAsking
      ? { label: hudAsk, value: `${Math.min(state.ask + 1, asks)}/${asks}` }
      : { label: hudStop, value: `${Math.min(state.stop + 1, stops.length)}/${stops.length}` },
    {
      label: hudMoves,
      value: `${state.moves}/${specification.targetMoves}`,
      tone: state.moves > parent ? "warn" : "default",
    },
    {
      label: hudDesync,
      value: String(state.desyncs + state.wrong),
      tone: state.desyncs + state.wrong === 0 ? "good" : "warn",
    },
    hasPempek(specification)
      ? { label: hudTranslate, value: String(state.translations), tone: state.core.isTranslated ? "good" : "default" }
      : null,
    forget === "verify" && !state.core.isPlain
      ? { label: hudCheck, value: `${checked}/${toVerify(specification).length}` }
      : null,
    {
      label: hudPatience,
      value: `${state.patience}/${specification.patience}`,
      tone: state.patience <= 1 ? "bad" : "default",
    },
  ] satisfies (HudItem | null)[]);
}
