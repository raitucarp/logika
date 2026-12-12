import { compact, padStart } from "lodash-es";
import type { HudItem } from "../engine";
import type { ContractSpec, Edge, Labels, Prop, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export type Stamp = "none" | "pass" | "fail";

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  stall?: string;
  edge?: string;
  ghost?: string;
  badge?: Prop;
  action?: "check" | "reject";
}

export interface SessionState {
  /** Index of the merchant whose contract is open. */
  contract: number;
  /** Player ribbons on the water (gold guild ribbons live in the contract). */
  laid: Edge[];
  /** Order the ribbons were laid in (for undo). */
  history: Edge[];
  /** Stall a new ribbon starts from. */
  from: string | null;
  hover: Target | null;
  checksLeft: number;
  mistakes: number;
  /** Every contract so far met with its fewest ribbons. */
  thrifty: boolean;
  laidTotal: number;
  parTotal: number;
  /** Stamps of the last inspection per badge, and why a badge failed (shown again on hover). */
  stamps: Partial<Record<Prop, Stamp>>;
  reasons: Partial<Record<Prop, string>>;
  time: number | null;
  busy: boolean;
  done: boolean;
}

export const createState = (spec: Spec): SessionState => ({
  contract: 0,
  laid: [...(spec.contracts[0]?.start ?? [])],
  history: [],
  from: null,
  hover: null,
  checksLeft: spec.checks,
  mistakes: 0,
  thrifty: true,
  laidTotal: 0,
  parTotal: 0,
  stamps: {},
  reasons: {},
  time: spec.time ?? null,
  busy: false,
  done: false,
});

export const contractOf = (spec: Spec, state: SessionState): ContractSpec => spec.contracts[state.contract] ?? spec.contracts[0];

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.stall === b.stall && a.edge === b.edge && a.ghost === b.ghost && a.badge === b.badge && a.action === b.action;

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const c = contractOf(spec, state);
  const left = c.budget - state.laid.length;
  return compact([
    { label: labels.hudRibbons, value: `${left}/${c.budget}`, tone: left === 0 ? "warn" : "default" },
    { label: labels.hudChecks, value: `${state.checksLeft}/${spec.checks}`, tone: state.checksLeft <= 1 ? "bad" : "default" },
    { label: labels.hudThrift, value: `${state.laid.length}/${c.par}`, tone: state.laid.length > c.par ? "warn" : "good" },
    spec.contracts.length > 1 ? { label: labels.hudContract, value: `${state.contract + 1}/${spec.contracts.length}` } : null,
    state.time !== null ? { label: labels.hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" } : null,
    { label: labels.hudFrom, value: state.from ?? labels.none, tone: state.from ? "good" : "default" },
  ] satisfies (HudItem | null)[]);
}
