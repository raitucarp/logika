import type { HudItem } from "../engine";
import { zigPrefix } from "./order";
import type { Lanes, Pan, Specification } from "./types";

/** Shared session state (kept when the field is rebuilt for a turned screen), what the pointer can reach, and the HUD. */

export interface Target {
  /** A pan of the field (inside the window or beyond its edge), keyed `"n,m"`. */
  readonly pan?: string;
  readonly button?: string;
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.pan === otherTarget.pan && target.button === otherTarget.button;

export interface SessionState {
  round: number;
  /** The raking path: pan 0 gets the first tally number, pan 1 the next, … */
  path: Pan[];
  /** Pans raked before this round (they cannot be undone). */
  base: number;
  /** The lane system in force (null while the board still asks for one). */
  lanes: Lanes | null;
  mistakes: number;
  undos: number;
  hints: number;
  patience: number;
  hover: Target | null;
  /** The pan a hint points at. */
  hint: Pan | null;
  /** The pointer is held down and drawing. */
  isDrawing: boolean;
  isBusy: boolean;
  isDone: boolean;
}

export const createState = ({ preset, patience }: Specification): SessionState => ({
  round: 0,
  path: zigPrefix(Math.max(1, preset ?? 1)),
  base: 0,
  lanes: null,
  mistakes: 0,
  undos: 0,
  hints: 0,
  patience,
  hover: null,
  hint: null,
  isDrawing: false,
  isBusy: false,
  isDone: false,
});

export function hudItems(specification: Specification, state: SessionState, labels: Record<string, string>): HudItem[] {
  const { rounds, offset } = specification;
  return [
    {
      label: labels.hudPatience,
      value: `${state.patience}/${specification.patience}`,
      tone: state.patience <= 1 ? "bad" : "default",
    },
    { label: labels.hudRound, value: `${Math.min(state.round + 1, rounds.length)}/${rounds.length}` },
    { label: labels.hudNext, value: String((offset ?? 0) + state.path.length) },
    { label: labels.hudUndo, value: String(state.undos), tone: state.undos > 0 ? "warn" : "default" },
    { label: labels.hudHint, value: String(state.hints), tone: state.hints > 0 ? "warn" : "default" },
  ];
}
