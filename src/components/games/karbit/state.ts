import type { HudItem } from "../engine";
import { blemishOf } from "./rules";
import { none } from "./rounds";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/**
 * "siap": a volley waits for Mulai. "hitung": Iman walks in (count-in).
 * "salvo": the volley plays. "timbang": a judgement waits for a plank.
 * "jeda": a short pause between rounds. "selesai": the level is over.
 */
export type Phase = "siap" | "hitung" | "salvo" | "timbang" | "jeda" | "selesai";

/** What a pointer (or the keyboard) points at: a plank or a cannon. */
export interface Target {
  button?: "start" | "tempo" | "option";
  option?: number;
  cannon?: number;
}

export interface SessionState {
  round: number;
  phase: Phase;
  /** Beats walked in the volley (negative during the count-in). */
  beat: number;
  fired: boolean[];
  judged: boolean[];
  /** The current volley is clean and recorded. */
  solved: boolean;
  /** Errors in the current volley (a clean replay is needed when > 0). */
  errors: number;
  /** Options already chosen wrongly in the current judgement. */
  struck: number[];
  hover: Target | null;
  slow: boolean;
  karbit: number;
  misfires: number;
  misses: number;
  wrongJudge: number;
}

export function createState(spec: Spec): SessionState {
  return {
    round: 0,
    phase: "jeda",
    beat: 0,
    fired: none(spec.cannons),
    judged: none(spec.cannons),
    solved: false,
    errors: 0,
    struck: [],
    hover: null,
    slow: false,
    karbit: spec.karbit,
    misfires: 0,
    misses: 0,
    wrongJudge: 0,
  };
}

/** Clears the cannons for a fresh volley. */
export const resetVolley = (state: SessionState, w: number) =>
  Object.assign(state, { fired: none(w), judged: none(w), errors: 0, solved: false });

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.button === b.button && a.option === b.option && a.cannon === b.cannon;

export function hudItems(spec: Spec, rounds: number, state: SessionState, labels: Labels): HudItem[] {
  const blemish = blemishOf(state);
  return [
    { label: labels.hudRound, value: `${Math.min(state.round + 1, rounds)}/${rounds}` },
    { label: labels.hudKarbit, value: `${state.karbit}/${spec.karbit}`, tone: state.karbit <= 2 ? "bad" : "default" },
    { label: labels.hudBlemish, value: String(blemish), tone: blemish <= spec.stars[0] ? "good" : blemish <= spec.stars[1] ? "warn" : "bad" },
    { label: labels.hudTempo, value: state.slow ? labels.tempoSlow : labels.tempoNormal },
  ];
}
