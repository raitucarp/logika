import { compact } from "lodash-es";
import type { HudItem } from "../engine";
import type { RoundInfo, Seating } from "./round";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  dancer?: string;
  mat?: string;
  button?: "tepuk" | "tolak";
}

/** Mats and dancers lit after a judgement: the witnesses of a broken contract. */
export interface Flash {
  mats: string[];
  tone: "bad" | "good";
}

export interface SessionState extends Seating {
  round: number;
  /** Mats pointed out as witnesses (chant rounds). */
  marks: string[];
  /** Mats already called back (walk-back rounds). */
  answered: number;
  selected: string | null;
  hover: Target | null;
  /** Moves in this round, the fewest that do it (from the opening formation), and moves beyond par in finished rounds. */
  moves: number;
  par: number;
  extra: number;
  mistakes: number;
  late: number;
  spirit: number;
  /** Beats elapsed in the current bar (fractional). */
  beat: number;
  flash: Flash | null;
  busy: boolean;
  done: boolean;
}

export const createState = (spec: Spec): SessionState => ({
  round: 0,
  assign: {},
  rolled: [],
  marks: [],
  answered: 0,
  selected: null,
  hover: null,
  moves: 0,
  par: 0,
  extra: 0,
  mistakes: 0,
  late: 0,
  spirit: spec.spirit,
  beat: 0,
  flash: null,
  busy: false,
  done: false,
});

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.dancer === b.dancer && a.mat === b.mat && a.button === b.button;

export function hudItems(spec: Spec, info: RoundInfo, state: SessionState, labels: Labels): HudItem[] {
  const par = state.par;
  const left = Math.max(0, info.spec.beats - Math.floor(state.beat));
  return compact([
    { label: labels.hudRound, value: `${state.round + 1}/${spec.rounds.length}` },
    { label: labels.hudSpirit, value: `${state.spirit}/${spec.spirit}`, tone: state.spirit <= 1 ? "bad" : "default" },
    info.spec.kind !== "atur" ? null : { label: labels.hudMoves, value: `${state.moves}/${par}`, tone: state.moves > par ? "warn" : "default" },
    { label: labels.hudBeats, value: String(left), tone: left <= 3 ? "warn" : "default" },
  ] satisfies (HudItem | null)[]);
}
