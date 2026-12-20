import { constant, map, times } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import type { Outcome } from "./law-keys";
import type { Stamp, Tally } from "./rules";
import type { Labels, Specification } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a cargo crate, a witness slot or a plaque. */
export interface Target {
  readonly cargo?: number;
  readonly slot?: number;
  readonly plaque?: string;
}

export interface SessionState extends Tally {
  step: number;
  /** Members put in the witness slots (cargo values as written in the level data). */
  slots: (string | null)[];
  /** The slot the next crate goes to. */
  cursor: number;
  /** The last tested case, shown on Indah's slate. */
  result: Outcome | null;
  /** Plaques Haruna turned down in this check (they turn grey). */
  tried: number[];
  readonly stamps: (Stamp | null)[];
  patience: number;
  hover: Target | null;
  /** A crate or slot lit for a moment after a move. */
  flash: Target | null;
  isBusy: boolean;
  isDone: boolean;
}

export function createState(specification: Specification): SessionState {
  return {
    step: 0,
    slots: [null, null, null],
    cursor: 0,
    result: null,
    tried: [],
    stamps: times(specification.steps.length, constant(null)),
    patience: specification.patience,
    hover: null,
    flash: null,
    isBusy: false,
    isDone: false,
    wrongWitness: 0,
    wrongReason: 0,
    looks: 0,
  };
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.cargo === otherTarget.cargo &&
  target.slot === otherTarget.slot &&
  target.plaque === otherTarget.plaque;

/** "✓ ✓ ✗ · ·": the checks so far. */
export const progressText = ({ progressOk, progressFail, progressTodo }: Labels, { stamps }: SessionState) => {
  const writeStampMark = (stamp: Stamp | null) =>
    match(stamp)
      .with("ok", constant(progressOk))
      .with("fail", constant(progressFail))
      .otherwise(constant(progressTodo));
  return map(stamps, writeStampMark).join(" ");
};

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudCheck, hudPatience, hudLooks, hudMistakes } = labels;
  const { steps, freeLooks } = specification;
  const length = steps.length;
  const mistakes = state.wrongWitness + state.wrongReason;
  return [
    { label: hudCheck, value: `${Math.min(state.step + 1, length)}/${length} · ${progressText(labels, state)}` },
    {
      label: hudPatience,
      value: `${state.patience}/${specification.patience}`,
      tone: state.patience <= 1 ? "bad" : "default",
    },
    { label: hudLooks, value: `${state.looks}/${freeLooks}`, tone: state.looks > freeLooks ? "warn" : "default" },
    { label: hudMistakes, value: String(mistakes), tone: mistakes === 0 ? "good" : "warn" },
  ];
}
