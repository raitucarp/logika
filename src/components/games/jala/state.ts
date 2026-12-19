import { compact, join, padStart } from "lodash-es";
import { match, P } from "ts-pattern";
import type { HudItem } from "../engine";
import { productSize, schoolsOf, type Cell, type School } from "./rules";
import { fill, lineText, pairText, UNI } from "./notation";
import type { Labels, Spec } from "./types";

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

export const createState = (spec: Spec): SessionState => ({
  hover: null,
  aim: null,
  typed: [],
  isSweep: false,
  nets: spec.nets,
  sweeps: spec.sweeps ?? 0,
  used: 0,
  tears: 0,
  remaining: schoolsOf(spec),
  caught: 0,
  why: new Map(),
  hold: spec.hold?.start ?? 0,
  isHoldLocked: false,
  tide: spec.tide ?? null,
  isBusy: false,
  isDone: false,
  isHinted: false,
  hoverKey: "",
});

/** Schools the level asks for: every crossing of the product, or the board's schools. */
export const totalSchools = (spec: Spec) => (spec.fillAll ? productSize(spec) : (spec.schools ?? []).length);

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

const aimText = (spec: Spec, state: SessionState, { none }: Labels) =>
  match({ isTyped: state.typed.length > 0, aim: state.aim })
    .with({ isTyped: true }, () => `${UNI.lt}${join([...state.typed, "…"], ", ")}${UNI.rt}`)
    .with({ aim: P.nonNullable }, ({ aim }) => (state.isSweep ? lineText(UNI, spec, aim) : pairText(UNI, spec, aim)))
    .otherwise(() => none);

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudNets, hudSweeps, hudFish, hudHold, hudHoldOpen, hudTide, hudAim } = labels;
  const total = totalSchools(spec);
  return compact([
    { label: hudNets, value: `${state.nets}`, tone: state.nets <= 1 ? "warn" : "default" },
    spec.sweeps ? { label: hudSweeps, value: `${state.sweeps}`, tone: state.isSweep ? "good" : "default" } : null,
    { label: hudFish, value: `${state.caught}/${total}`, tone: state.caught === total ? "good" : "default" },
    spec.hold
      ? {
          label: hudHold,
          value: state.isHoldLocked ? `${state.caught}/${state.hold}` : fill(hudHoldOpen, { n: state.hold }),
          tone: state.isHoldLocked && state.caught >= state.hold ? "warn" : "default",
        }
      : null,
    state.tide !== null ? { label: hudTide, value: clock(state.tide), tone: state.tide <= 20 ? "bad" : "default" } : null,
    state.aim || state.typed.length > 0 ? { label: hudAim, value: aimText(spec, state, labels) } : null,
  ] satisfies (HudItem | null)[]);
}
