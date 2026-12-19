import type { HudItem } from "../engine";
import type { Status } from "./cabinet";
import { initialWorld, type World } from "./rules";
import { nameOf } from "./text";
import type { Labels, Spec } from "./types";

/** What a pointer or the keyboard cursor can point at. */
export interface Target {
  readonly cab?: string;
  readonly sign?: string;
  readonly item?: string;
  readonly spot?: number;
  readonly action?: "check" | "declare";
}

/** Mutable session state (kept in the session closure). */
export interface SessionState {
  world: World;
  /** Cabinet whose catalogue is being edited. */
  selected: string | null;
  hover: Target | null;
  cursor: number;
  moves: number;
  mistakes: number;
  checksLeft: number;
  checksUsed: number;
  lastFixed: string | null;
  /** Verdict of the last check per cabinet (cleared by any change). */
  status: Record<string, Status>;
  /** Why a cabinet failed the last check (shown again on hover). */
  reasons: Record<string, string>;
  /** Cabinets still playing their shatter animation. */
  fading: string[];
  isBusy: boolean;
  isDone: boolean;
}

export const createState = (spec: Spec): SessionState => ({
  world: initialWorld(spec),
  selected: null,
  hover: null,
  cursor: -1,
  moves: 0,
  mistakes: 0,
  checksLeft: spec.checks,
  checksUsed: 0,
  lastFixed: null,
  status: {},
  reasons: {},
  fading: [],
  isBusy: false,
  isDone: false,
});

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.cab === otherTarget.cab && target.sign === otherTarget.sign && target.item === otherTarget.item && target.spot === otherTarget.spot && target.action === otherTarget.action;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudChecks, hudMoves, hudFixed, none, hudEditing } = labels;
  const { checks, parMoves } = spec;
  return [
    { label: hudChecks, value: `${state.checksLeft}/${checks}`, tone: state.checksLeft <= 1 ? "bad" : "default" },
    { label: hudMoves, value: `${state.moves}/${parMoves}`, tone: state.moves > parMoves ? "warn" : "default" },
    { label: hudFixed, value: state.lastFixed ?? none, tone: state.lastFixed ? "warn" : "default" },
    { label: hudEditing, value: state.selected ? nameOf(spec, state.selected) : none },
  ];
}
