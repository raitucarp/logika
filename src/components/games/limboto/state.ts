import { compact, some } from "lodash-es";
import type { HudItem } from "../engine";
import type { Q } from "./q";
import { startLevels, type Levels } from "./rules";
import type { Surd } from "./surd";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a mark on a post, or a plaque. */
export interface Target {
  mark?: { post: string; i: number };
  plaque?: string;
}

/** Marks lit after a move (by value, on every post that shows them). */
export interface Flash {
  marks: Q[];
  tone: "good" | "bad";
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
  busy: boolean;
  done: boolean;
}

export function createState(spec: Spec): SessionState {
  return {
    step: 0,
    count: 9,
    levels: startLevels(spec),
    zoom: 0,
    phase: "pick",
    rope: null,
    stains: [],
    flash: null,
    hover: null,
    trust: spec.trust,
    mistakes: 0,
    spills: 0,
    moves: 0,
    wasted: 0,
    busy: false,
    done: false,
  };
}

export const sameTarget = (x: Target | null, y: Target | null) =>
  !!x && !!y && x.plaque === y.plaque && x.mark?.post === y.mark?.post && x.mark?.i === y.mark?.i;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const step = spec.steps[state.step] ?? spec.steps[0];
  const fills = some(spec.steps, { kind: "fill" });
  return compact([
    { label: labels.hudStep, value: `${Math.min(state.step + 1, spec.steps.length)}/${spec.steps.length}` },
    { label: labels.hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: labels.hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    fills ? { label: labels.hudSpill, value: String(state.spills), tone: state.spills === 0 ? "good" : "warn" } : null,
    step.kind === "fill" ? { label: labels.hudMoves, value: `${state.moves}/${step.par}`, tone: state.moves > step.par ? "warn" : "default" } : null,
  ] satisfies (HudItem | null)[]);
}
