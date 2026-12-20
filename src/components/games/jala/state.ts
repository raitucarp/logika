import { compact, constant, join, padStart } from "lodash-es";
import { match, P } from "ts-pattern";
import type { HudItem } from "../engine";
import { productSize, schoolsOf, type Cell, type School } from "./rules";
import { fill, lineText, pairText, UNIFORM } from "./notation";
import type { Labels, Specification } from "./types";

interface WhenWithAimInput {
  aim: Cell;
}

/** Mutable session state (lives in the session closure) and the HUD built from it. */
export interface SessionState {
  hover: Cell | null;
  aim: Cell | null;
  /** Coordinates typed on the keyboard so far, first coordinate first. */
  typed: string[];
  isSweep: boolean;
  nets: number;
  sweeps: number;
  used: number;
  tears: number;
  remaining: School[];
  caught: number;
  /** Explanations of what happened at each cast crossing (re-shown on hover). */
  readonly why: Map<string, string>;
  hold: number;
  isHoldLocked: boolean;
  tide: number | null;
  isBusy: boolean;
  isDone: boolean;
  isHinted: boolean;
  /** Last thing the pointer hovered (to toast explanations once per change). */
  hoverKey: string;
}

export const createState = (specification: Specification): SessionState => ({
  hover: null,
  aim: null,
  typed: [],
  isSweep: false,
  nets: specification.nets,
  sweeps: specification.sweeps ?? 0,
  used: 0,
  tears: 0,
  remaining: schoolsOf(specification),
  caught: 0,
  why: new Map(),
  hold: specification.hold?.start ?? 0,
  isHoldLocked: false,
  tide: specification.tide ?? null,
  isBusy: false,
  isDone: false,
  isHinted: false,
  hoverKey: "",
});

/** Schools the level asks for: every crossing of the product, or the board's schools. */
export const totalSchools = (specification: Specification) =>
  specification.fillAll ? productSize(specification) : (specification.schools ?? []).length;

export const clock = (seconds: number) => {
  const wholeSeconds = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(wholeSeconds / 60)}:${padStart(String(wholeSeconds % 60), 2, "0")}`;
};

const aimText = (specification: Specification, state: SessionState, { none }: Labels) => {
  const whenTyped = () => `${UNIFORM.leftAngle}${join([...state.typed, "…"], ", ")}${UNIFORM.rightAngle}`;
  const whenWithAim = ({ aim }: WhenWithAimInput) =>
    state.isSweep ? lineText(UNIFORM, specification, aim) : pairText(UNIFORM, specification, aim);
  return match({ isTyped: state.typed.length > 0, aim: state.aim })
    .with({ isTyped: true }, whenTyped)
    .with({ aim: P.nonNullable }, whenWithAim)
    .otherwise(constant(none));
};

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudNets, hudSweeps, hudFish, hudHold, hudHoldOpen, hudTide, hudAim } = labels;
  const total = totalSchools(specification);
  return compact([
    { label: hudNets, value: `${state.nets}`, tone: state.nets <= 1 ? "warn" : "default" },
    specification.sweeps
      ? { label: hudSweeps, value: `${state.sweeps}`, tone: state.isSweep ? "good" : "default" }
      : null,
    { label: hudFish, value: `${state.caught}/${total}`, tone: state.caught === total ? "good" : "default" },
    specification.hold
      ? {
          label: hudHold,
          value: state.isHoldLocked ? `${state.caught}/${state.hold}` : fill(hudHoldOpen, { n: state.hold }),
          tone: state.isHoldLocked && state.caught >= state.hold ? "warn" : "default",
        }
      : null,
    state.tide !== null
      ? { label: hudTide, value: clock(state.tide), tone: state.tide <= 20 ? "bad" : "default" }
      : null,
    state.aim || state.typed.length > 0 ? { label: hudAim, value: aimText(specification, state, labels) } : null,
  ] satisfies (HudItem | null)[]);
}
