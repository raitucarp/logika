import { compact, some } from "lodash-es";
import type { HudItem } from "../engine";
import type { Rational } from "./fractions";
import { startLevels, type Levels } from "./rules";
import type { Surd } from "./surd";
import type { Labels, Specification } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a mark on a post, or a plaque. */
export interface Target {
  readonly mark?: { readonly post: string; readonly index: number };
  readonly plaque?: string;
}

/** Marks lit after a move (by value, on every post that shows them). */
export interface Flash {
  readonly marks: Rational[];
  readonly tone: "good" | "bad";
}

export interface SessionState {
  step: number;
  /** Marks per post window: nine on wide canvases, five on tall ones (set by the layout). */
  count: number;
  levels: Levels;
  zoom: number;
  /** A compare step first asks which basin is higher, then for a witness mark. */
  phase: "pick" | "witness";
  /** The flood rope (null: not tied yet) and the stains the season's days left. */
  rope: Surd | null;
  stains: Surd[];
  flash: Flash | null;
  hover: Target | null;
  trust: number;
  mistakes: number;
  spills: number;
  moves: number;
  wasted: number;
  isBusy: boolean;
  isDone: boolean;
}

export function createState(specification: Specification): SessionState {
  return {
    step: 0,
    count: 9,
    levels: startLevels(specification),
    zoom: 0,
    phase: "pick",
    rope: null,
    stains: [],
    flash: null,
    hover: null,
    trust: specification.trust,
    mistakes: 0,
    spills: 0,
    moves: 0,
    wasted: 0,
    isBusy: false,
    isDone: false,
  };
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.plaque === otherTarget.plaque &&
  target.mark?.post === otherTarget.mark?.post &&
  target.mark?.index === otherTarget.mark?.index;

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudStep, hudTrust, hudMistakes, hudSpill, hudMoves } = labels;
  const { steps } = specification;
  const step = steps[state.step] ?? steps[0];
  const isFilling = some(steps, { kind: "fill" });
  return compact([
    { label: hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    { label: hudTrust, value: `${state.trust}/${specification.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    isFilling ? { label: hudSpill, value: String(state.spills), tone: state.spills === 0 ? "good" : "warn" } : null,
    step.kind === "fill"
      ? {
          label: hudMoves,
          value: `${state.moves}/${step.targetMoves}`,
          tone: state.moves > step.targetMoves ? "warn" : "default",
        }
      : null,
  ] satisfies (HudItem | null)[]);
}
