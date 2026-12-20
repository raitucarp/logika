import { compact, constant, filter, find, maxBy } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { bookParent } from "./rules";
import type { BoatSpecification, Labels, Pair, Specification } from "./types";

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
  readonly specification: BoatSpecification;
  readonly lane: number;
  phase: "sailing" | "waiting" | "leaving";
  /** Progress of the approach (0 → 1), then of the leaving (0 → 1). */
  progress: number;
  /** Seconds spent waiting at the answer line. */
  wait: number;
  outcome: Outcome | null;
  /** The reply it was given (for the leaving direction). */
  given: string | null;
}

export interface Target {
  readonly cell?: string;
  readonly row?: string;
  readonly column?: string;
  readonly button?: string;
  readonly boat?: number;
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.cell === otherTarget.cell &&
  target.row === otherTarget.row &&
  target.column === otherTarget.column &&
  target.button === otherTarget.button &&
  target.boat === otherTarget.boat;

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

export const createState = (specification: Specification): SessionState => ({
  phase: specification.notes ? "edit" : "watch",
  book: specification.book ?? [],
  edits: 0,
  par: bookParent(specification),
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

const isWaiting = ({ phase }: Boat) => phase === "waiting";

/** The boat the lamp answers: the chosen one, or the one waiting longest. */
export const current = (state: SessionState): Boat | null => {
  const waiting = filter(state.boats, isWaiting);
  const isSelectedBoat = ({ id }: Boat) => id === state.selected;
  return find(waiting, isSelectedBoat) ?? maxBy(waiting, "wait") ?? null;
};

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { par } = state;
  const { hulls, notes } = specification;
  const left = hulls - state.aground;
  return compact([
    {
      label: labels.hudAground,
      value: `${state.aground}/${hulls}`,
      tone: match(left)
        .returnType<"good" | "bad" | "default" | "warn" | undefined>()
        .when(constant(left <= 1), constant("bad"))
        .when(constant(state.aground), constant("warn"))
        .otherwise(constant("default")),
    },
    { label: labels.hudWrong, value: String(state.mistakes), tone: state.mistakes ? "warn" : "default" },
    { label: labels.hudBoats, value: `${state.resolved}/${specification.boats.length}` },
    notes
      ? { label: labels.hudEdits, value: `${state.edits}/${par}`, tone: state.edits > par ? "warn" : "default" }
      : null,
  ] satisfies (HudItem | null)[]);
}
