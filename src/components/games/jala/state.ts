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
  sweep: boolean;
  nets: number;
  sweeps: number;
  used: number;
  tears: number;
  remaining: School[];
  caught: number;
  /** Explanations of what happened at each cast crossing (re-shown on hover). */
  why: Map<string, string>;
  hold: number;
  holdLocked: boolean;
  tide: number | null;
  busy: boolean;
  done: boolean;
  hinted: boolean;
  /** Last thing the pointer hovered (to toast explanations once per change). */
  hoverKey: string;
}

export const createState = (spec: Spec): SessionState => ({
  hover: null,
  aim: null,
  typed: [],
  sweep: false,
  nets: spec.nets,
  sweeps: spec.sweeps ?? 0,
  used: 0,
  tears: 0,
  remaining: schoolsOf(spec),
  caught: 0,
  why: new Map(),
  hold: spec.hold?.start ?? 0,
  holdLocked: false,
  tide: spec.tide ?? null,
  busy: false,
  done: false,
  hinted: false,
  hoverKey: "",
});

/** Schools the level asks for: every crossing of the product, or the board's schools. */
export const totalSchools = (spec: Spec) => (spec.fillAll ? productSize(spec) : (spec.schools ?? []).length);

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

const aimText = (spec: Spec, state: SessionState, labels: Labels) =>
  match({ typed: state.typed.length > 0, aim: state.aim })
    .with({ typed: true }, () => `${UNI.lt}${join([...state.typed, "…"], ", ")}${UNI.rt}`)
    .with({ aim: P.nonNullable }, ({ aim }) => (state.sweep ? lineText(UNI, spec, aim) : pairText(UNI, spec, aim)))
    .otherwise(() => labels.none);

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const total = totalSchools(spec);
  return compact([
    { label: labels.hudNets, value: `${state.nets}`, tone: state.nets <= 1 ? "warn" : "default" },
    spec.sweeps ? { label: labels.hudSweeps, value: `${state.sweeps}`, tone: state.sweep ? "good" : "default" } : null,
    { label: labels.hudFish, value: `${state.caught}/${total}`, tone: state.caught === total ? "good" : "default" },
    spec.hold
      ? {
          label: labels.hudHold,
          value: state.holdLocked ? `${state.caught}/${state.hold}` : fill(labels.hudHoldOpen, { n: state.hold }),
          tone: state.holdLocked && state.caught >= state.hold ? "warn" : "default",
        }
      : null,
    state.tide !== null ? { label: labels.hudTide, value: clock(state.tide), tone: state.tide <= 20 ? "bad" : "default" } : null,
    state.aim || state.typed.length > 0 ? { label: labels.hudAim, value: aimText(spec, state, labels) } : null,
  ] satisfies (HudItem | null)[]);
}
