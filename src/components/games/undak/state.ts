import { compact, constant, keys, padStart } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { heightOf } from "./rules";
import type { RoundInformation } from "./round";
import type { Labels, Specification } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export type Phase = "strip" | "build" | "close" | "settled";

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  readonly stone?: string;
  readonly terrace?: number;
  readonly slip?: number;
  readonly basket?: number;
  readonly action?: "gong";
  readonly elder?: boolean;
}

export interface SessionState {
  round: number;
  phase: Phase;
  /** Terrace (1-based) of every stone standing on the punden. */
  placed: Record<string, number>;
  /** Slot on its terrace of every standing stone. */
  slots: Record<string, number>;
  /** Stone in the player's hands. */
  held: string | null;
  /** Lontar slips burned (strip rounds) and basket slips carved in (close rounds). */
  burned: number[];
  added: number[];
  hover: Target | null;
  blessings: number;
  mistakes: number;
  /** Rounds built, and how many of them as low as possible. */
  built: number;
  low: number;
  time: number | null;
  isBusy: boolean;
  isDone: boolean;
}

export const phaseFor = ({ specification }: RoundInformation): Phase =>
  specification.ledger === "strip" ? "strip" : "build";

export const createState = ({ blessings, time }: Specification, first: RoundInformation): SessionState => ({
  round: 0,
  phase: phaseFor(first),
  placed: {},
  slots: {},
  held: null,
  burned: [],
  added: [],
  hover: null,
  blessings,
  mistakes: 0,
  built: 0,
  low: 0,
  time: time ?? null,
  isBusy: false,
  isDone: false,
});

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.stone === otherTarget.stone &&
  target.terrace === otherTarget.terrace &&
  target.slip === otherTarget.slip &&
  target.basket === otherTarget.basket &&
  target.action === otherTarget.action &&
  target.elder === otherTarget.elder;

export const clock = (seconds: number) => {
  const wholeSeconds = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(wholeSeconds / 60)}:${padStart(String(wholeSeconds % 60), 2, "0")}`;
};

const phaseLabel = ({ phaseStrip, phaseBuild, phaseClose, phaseDone }: Labels, phase: Phase) =>
  match(phase)
    .with("strip", constant(phaseStrip))
    .with("build", constant(phaseBuild))
    .with("close", constant(phaseClose))
    .with("settled", constant(phaseDone))
    .exhaustive();

export function hudItems(
  specification: Specification,
  information: RoundInformation,
  state: SessionState,
  labels: Labels
): HudItem[] {
  const { hudBless, hudHeight, none, hudStones, hudRound, hudPhase, hudTime, hudHold } = labels;
  const { rounds } = specification;
  const height = heightOf(state.placed);
  const { par, label } = information;
  return compact([
    {
      label: hudBless,
      value: `${state.blessings}/${specification.blessings}`,
      tone: state.blessings <= 1 ? "bad" : "default",
    },
    { label: hudHeight, value: `${height}/${par ?? none}`, tone: par !== null && height > par ? "warn" : "default" },
    { label: hudStones, value: `${keys(state.placed).length}/${information.specification.stones.length}` },
    rounds.length > 1 ? { label: hudRound, value: `${state.round + 1}/${rounds.length}` } : null,
    information.specification.ledger ? { label: hudPhase, value: phaseLabel(labels, state.phase) } : null,
    state.time !== null
      ? { label: hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" }
      : null,
    { label: hudHold, value: state.held ? label(state.held) : none, tone: state.held ? "good" : "default" },
  ] satisfies (HudItem | null)[]);
}
