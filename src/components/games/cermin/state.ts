import type { HudItem } from "../engine";
import type { Status } from "./cabinet";
import { initialWorld, type World } from "./rules";
import { nameOf } from "./text";
import type { Labels, Spec } from "./types";

/** What a pointer or the keyboard cursor can point at. */
export interface Target {
  cab?: string;
  sign?: string;
  item?: string;
  spot?: number;
  action?: "check" | "declare";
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
  busy: boolean;
  done: boolean;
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
  busy: false,
  done: false,
});

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.cab === b.cab && a.sign === b.sign && a.item === b.item && a.spot === b.spot && a.action === b.action;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  return [
    { label: labels.hudChecks, value: `${state.checksLeft}/${spec.checks}`, tone: state.checksLeft <= 1 ? "bad" : "default" },
    { label: labels.hudMoves, value: `${state.moves}/${spec.parMoves}`, tone: state.moves > spec.parMoves ? "warn" : "default" },
    { label: labels.hudFixed, value: state.lastFixed ?? labels.none, tone: state.lastFixed ? "warn" : "default" },
    { label: labels.hudEditing, value: state.selected ? nameOf(spec, state.selected) : labels.none },
  ];
}
