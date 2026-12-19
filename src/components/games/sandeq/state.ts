import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import type { Outcome } from "./laws";
import type { Stamp, Tally } from "./rules";
import type { Labels, Spec } from "./types";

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

export function createState(spec: Spec): SessionState {
  return {
    step: 0,
    slots: [null, null, null],
    cursor: 0,
    result: null,
    tried: [],
    stamps: times(spec.steps.length, () => null),
    patience: spec.patience,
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
  !!target && !!otherTarget && target.cargo === otherTarget.cargo && target.slot === otherTarget.slot && target.plaque === otherTarget.plaque;

/** "✓ ✓ ✗ · ·": the checks so far. */
export const progressText = ({ progressOk, progressFail, progressTodo }: Labels, { stamps }: SessionState) =>
  map(stamps, (stamp) => match(stamp)
    .with("ok", () => progressOk)
    .with("fail", () => progressFail)
    .otherwise(() => progressTodo)).join(" ");

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudCheck, hudPatience, hudLooks, hudMistakes } = labels;
  const { steps, freeLooks } = spec;
  const n = steps.length;
  const mistakes = state.wrongWitness + state.wrongReason;
  return [
    { label: hudCheck, value: `${Math.min(state.step + 1, n)}/${n} · ${progressText(labels, state)}` },
    { label: hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
    { label: hudLooks, value: `${state.looks}/${freeLooks}`, tone: state.looks > freeLooks ? "warn" : "default" },
    { label: hudMistakes, value: String(mistakes), tone: mistakes === 0 ? "good" : "warn" },
  ];
}
