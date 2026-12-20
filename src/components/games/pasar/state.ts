import { compact, padStart } from "lodash-es";
import type { HudItem } from "../engine";
import type { ContractSpecification, Edge, Labels, Prop, Specification } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export type Stamp = "none" | "pass" | "fail";

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  readonly stall?: string;
  readonly edge?: string;
  readonly ghost?: string;
  readonly badge?: Prop;
  readonly action?: "check" | "reject";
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
  isThrifty: boolean;
  laidTotal: number;
  readonly targetRibbonTotal: number;
  /** Stamps of the last inspection per badge, and why a badge failed (shown again on hover). */
  stamps: Partial<Record<Prop, Stamp>>;
  reasons: Partial<Record<Prop, string>>;
  time: number | null;
  isBusy: boolean;
  isDone: boolean;
}

export const createState = ({ contracts, checks, time }: Specification): SessionState => ({
  contract: 0,
  laid: [...(contracts[0]?.start ?? [])],
  history: [],
  from: null,
  hover: null,
  checksLeft: checks,
  mistakes: 0,
  isThrifty: true,
  laidTotal: 0,
  targetRibbonTotal: 0,
  stamps: {},
  reasons: {},
  time: time ?? null,
  isBusy: false,
  isDone: false,
});

export const contractOf = ({ contracts }: Specification, { contract }: SessionState): ContractSpecification =>
  contracts[contract] ?? contracts[0];

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.stall === otherTarget.stall &&
  target.edge === otherTarget.edge &&
  target.ghost === otherTarget.ghost &&
  target.badge === otherTarget.badge &&
  target.action === otherTarget.action;

export const clock = (seconds: number) => {
  const wholeSeconds = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(wholeSeconds / 60)}:${padStart(String(wholeSeconds % 60), 2, "0")}`;
};

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudRibbons, hudChecks, hudThrift, hudContract, hudTime, hudFrom, none } = labels;
  const { checks, contracts } = specification;
  const contract = contractOf(specification, state);
  const left = contract.budget - state.laid.length;
  return compact([
    { label: hudRibbons, value: `${left}/${contract.budget}`, tone: left === 0 ? "warn" : "default" },
    { label: hudChecks, value: `${state.checksLeft}/${checks}`, tone: state.checksLeft <= 1 ? "bad" : "default" },
    {
      label: hudThrift,
      value: `${state.laid.length}/${contract.targetRibbons}`,
      tone: state.laid.length > contract.targetRibbons ? "warn" : "good",
    },
    contracts.length > 1 ? { label: hudContract, value: `${state.contract + 1}/${contracts.length}` } : null,
    state.time !== null
      ? { label: hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" }
      : null,
    { label: hudFrom, value: state.from ?? none, tone: state.from ? "good" : "default" },
  ] satisfies (HudItem | null)[]);
}
