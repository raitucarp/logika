import { compact, filter, find, maxBy } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { bookPar } from "./rules";
import type { BoatSpec, Labels, Pair, Spec } from "./types";

/**
 * Shared session state (kept when the scene is rebuilt for a turned
 * screen): the book, the boats on the water, the log of lit pairs, the
 * counters behind the stars, what the pointer reaches, and the HUD.
 * Boats are drawn from this state every frame, so a rebuild loses nothing.
 */

/** How a boat leaves: on through the lit channel, back into the dark, or onto the rocks. */
export type Outcome = "safe" | "anchor" | "back" | "aground";

export interface Boat {
  readonly id: number;
  readonly spec: BoatSpec;
  readonly lane: number;
  phase: "sailing" | "waiting" | "leaving";
  /** Progress of the approach (0 → 1), then of the leaving (0 → 1). */
  t: number;
  /** Seconds spent waiting at the answer line. */
  wait: number;
  outcome: Outcome | null;
  /** The reply it was given (for the leaving direction). */
  given: string | null;
}

export interface Target {
  readonly cell?: string;
  readonly row?: string;
  readonly col?: string;
  readonly button?: string;
  readonly boat?: number;
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.cell === otherTarget.cell && target.row === otherTarget.row && target.col === otherTarget.col && target.button === otherTarget.button && target.boat === otherTarget.boat;

export interface SessionState {
  phase: "edit" | "watch";
  book: Pair[];
  edits: number;
  readonly par: number;
  over: number;
  launched: number;
  resolved: number;
  nextIn: number;
  boats: Boat[];
  selected: number | null;
  /** The log of lit pairs ⟨signal, reply⟩: the graph of f, written as the night goes on. */
  lit: Pair[];
  aground: number;
  mistakes: number;
  hover: Target | null;
  /** The lamp's last answer, for the beam: the lane it aimed at and whether it lit. */
  flash: { readonly lane: number; readonly isLit: boolean; readonly at: number } | null;
  /** Seconds of play so far (the frame clock of the session). */
  clock: number;
  isDone: boolean;
}

export const createState = (spec: Spec): SessionState => ({
  phase: spec.notes ? "edit" : "watch",
  book: spec.book ?? [],
  edits: 0,
  par: bookPar(spec),
  over: 0,
  launched: 0,
  resolved: 0,
  nextIn: 1,
  boats: [],
  selected: null,
  lit: [],
  aground: 0,
  mistakes: 0,
  hover: null,
  flash: null,
  clock: 0,
  isDone: false,
});

/** The boat the lamp answers: the chosen one, or the one waiting longest. */
export const current = (state: SessionState): Boat | null => {
  const waiting = filter(state.boats, ({ phase }) => phase === "waiting");
  return find(waiting, ({ id }) => id === state.selected) ?? maxBy(waiting, "wait") ?? null;
};

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { par } = state;
  const { hulls, notes } = spec;
  const left = hulls - state.aground;
  return compact([
    { label: labels.hudAground, value: `${state.aground}/${hulls}`, tone: match(left)
      .returnType<"good" | "bad" | "default" | "warn" | undefined>()
      .when(() => left <= 1, () => "bad")
      .when(() => state.aground, () => "warn")
      .otherwise(() => "default") },
    { label: labels.hudWrong, value: String(state.mistakes), tone: state.mistakes ? "warn" : "default" },
    { label: labels.hudBoats, value: `${state.resolved}/${spec.boats.length}` },
    notes ? { label: labels.hudEdits, value: `${state.edits}/${par}`, tone: state.edits > par ? "warn" : "default" } : null,
  ] satisfies (HudItem | null)[]);
}
