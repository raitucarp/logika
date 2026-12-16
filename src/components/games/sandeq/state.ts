import { map, times } from "lodash-es";
import type { HudItem } from "../engine";
import type { Outcome } from "./laws";
import type { Stamp, Tally } from "./rules";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a cargo crate, a witness slot or a plaque. */
export interface Target {
  cargo?: number;
  slot?: number;
  plaque?: string;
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
  stamps: (Stamp | null)[];
  patience: number;
  hover: Target | null;
  /** A crate or slot lit for a moment after a move. */
  flash: Target | null;
  busy: boolean;
  done: boolean;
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
    busy: false,
    done: false,
    wrongWitness: 0,
    wrongReason: 0,
    looks: 0,
  };
}

export const sameTarget = (x: Target | null, y: Target | null) =>
  !!x && !!y && x.cargo === y.cargo && x.slot === y.slot && x.plaque === y.plaque;

/** "✓ ✓ ✗ · ·": the checks so far. */
export const progressText = (labels: Labels, state: SessionState) =>
  map(state.stamps, (s) => (s === "ok" ? labels.progressOk : s === "fail" ? labels.progressFail : labels.progressTodo)).join(" ");

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const n = spec.steps.length;
  const mistakes = state.wrongWitness + state.wrongReason;
  return [
    { label: labels.hudCheck, value: `${Math.min(state.step + 1, n)}/${n} · ${progressText(labels, state)}` },
    { label: labels.hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
    { label: labels.hudLooks, value: `${state.looks}/${spec.freeLooks}`, tone: state.looks > spec.freeLooks ? "warn" : "default" },
    { label: labels.hudMistakes, value: String(mistakes), tone: mistakes === 0 ? "good" : "warn" },
  ];
}
