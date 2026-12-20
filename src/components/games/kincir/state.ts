import { compact, padStart } from "lodash-es";
import type { HudItem } from "../engine";
import type { Chute } from "./chute-rules";
import type { Labels, Specification } from "./types";

/** Shared session state (kept when the mill is rebuilt for a turned screen), what the pointer can reach, and the HUD. */

export interface Target {
  readonly sack?: string;
  readonly basket?: string;
  readonly chute?: string;
  readonly button?: string;
  readonly house?: number;
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.sack === otherTarget.sack &&
  target.basket === otherTarget.basket &&
  target.chute === otherTarget.chute &&
  target.button === otherTarget.button &&
  target.house === otherTarget.house;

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
  targetSteps: number;
  /** Steps over par summed over finished cards. */
  over: number;
  patience: number;
  mistakes: number;
  hover: Target | null;
  time: number | null;
  isBusy: boolean;
  isDone: boolean;
}

export const createState = ({ patience, time }: Specification): SessionState => ({
  round: 0,
  layout: [],
  chosen: null,
  tested: [],
  steps: 0,
  targetSteps: 0,
  over: 0,
  patience,
  mistakes: 0,
  hover: null,
  time: time ?? null,
  isBusy: false,
  isDone: false,
});

export const clock = (seconds: number) => {
  const wholeSeconds = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(wholeSeconds / 60)}:${padStart(String(wholeSeconds % 60), 2, "0")}`;
};

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { rounds } = specification;
  const hasTests = rounds[state.round]?.kind !== "build";
  return compact([
    {
      label: labels.hudPatience,
      value: `${state.patience}/${specification.patience}`,
      tone: state.patience <= 1 ? "bad" : "default",
    },
    { label: labels.hudOrder, value: `${Math.min(state.round + 1, rounds.length)}/${rounds.length}` },
    {
      label: hasTests ? labels.hudTests : labels.hudSteps,
      value: `${state.steps}/${state.targetSteps}`,
      tone: state.steps > state.targetSteps ? "warn" : "default",
    },
    state.time !== null
      ? { label: labels.hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" }
      : null,
  ] satisfies (HudItem | null)[]);
}
