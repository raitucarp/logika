import { compact, padStart } from "lodash-es";
import type { HudItem } from "../engine";
import type { Chute } from "./rules";
import type { Labels, Spec } from "./types";

/** Shared session state (kept when the mill is rebuilt for a turned screen), what the pointer can reach, and the HUD. */

export interface Target {
  sack?: string;
  basket?: string;
  chute?: string;
  button?: string;
  house?: number;
}

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.sack === b.sack && a.basket === b.basket && a.chute === b.chute && a.button === b.button && a.house === b.house;

export interface SessionState {
  round: number;
  /** Chutes laid for the card on the board. */
  layout: Chute[];
  /** The sack whose bin is chosen (the next basket clicked gets a chute from it). */
  chosen: string | null;
  /** Sacks already sent through the sealed mill(s). */
  tested: string[];
  /** Chute changes or tests on this card, and its par. */
  steps: number;
  par: number;
  /** Steps over par summed over finished cards. */
  over: number;
  patience: number;
  mistakes: number;
  hover: Target | null;
  time: number | null;
  busy: boolean;
  done: boolean;
}

export const createState = (spec: Spec): SessionState => ({
  round: 0,
  layout: [],
  chosen: null,
  tested: [],
  steps: 0,
  par: 0,
  over: 0,
  patience: spec.patience,
  mistakes: 0,
  hover: null,
  time: spec.time ?? null,
  busy: false,
  done: false,
});

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const tests = spec.rounds[state.round]?.kind !== "build";
  return compact([
    { label: labels.hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
    { label: labels.hudOrder, value: `${Math.min(state.round + 1, spec.rounds.length)}/${spec.rounds.length}` },
    { label: tests ? labels.hudTests : labels.hudSteps, value: `${state.steps}/${state.par}`, tone: state.steps > state.par ? "warn" : "default" },
    state.time !== null ? { label: labels.hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" } : null,
  ] satisfies (HudItem | null)[]);
}
