import { compact, keys, padStart } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { heightOf } from "./rules";
import type { RoundInfo } from "./round";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

export type Phase = "strip" | "build" | "close" | "settled";

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  stone?: string;
  terrace?: number;
  slip?: number;
  basket?: number;
  action?: "gong";
  elder?: boolean;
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
  busy: boolean;
  done: boolean;
}

export const phaseFor = (info: RoundInfo): Phase => (info.spec.ledger === "strip" ? "strip" : "build");

export const createState = (spec: Spec, first: RoundInfo): SessionState => ({
  round: 0,
  phase: phaseFor(first),
  placed: {},
  slots: {},
  held: null,
  burned: [],
  added: [],
  hover: null,
  blessings: spec.blessings,
  mistakes: 0,
  built: 0,
  low: 0,
  time: spec.time ?? null,
  busy: false,
  done: false,
});

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.stone === b.stone && a.terrace === b.terrace && a.slip === b.slip && a.basket === b.basket && a.action === b.action && a.elder === b.elder;

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${padStart(String(s % 60), 2, "0")}`;
};

const phaseLabel = (labels: Labels, phase: Phase) =>
  match(phase)
    .with("strip", () => labels.phaseStrip)
    .with("build", () => labels.phaseBuild)
    .with("close", () => labels.phaseClose)
    .with("settled", () => labels.phaseDone)
    .exhaustive();

export function hudItems(spec: Spec, info: RoundInfo, state: SessionState, labels: Labels): HudItem[] {
  const h = heightOf(state.placed);
  const par = info.par;
  return compact([
    { label: labels.hudBless, value: `${state.blessings}/${spec.blessings}`, tone: state.blessings <= 1 ? "bad" : "default" },
    { label: labels.hudHeight, value: `${h}/${par ?? labels.none}`, tone: par !== null && h > par ? "warn" : "default" },
    { label: labels.hudStones, value: `${keys(state.placed).length}/${info.spec.stones.length}` },
    spec.rounds.length > 1 ? { label: labels.hudRound, value: `${state.round + 1}/${spec.rounds.length}` } : null,
    info.spec.ledger ? { label: labels.hudPhase, value: phaseLabel(labels, state.phase) } : null,
    state.time !== null ? { label: labels.hudTime, value: clock(state.time), tone: state.time <= 30 ? "bad" : "default" } : null,
    { label: labels.hudHold, value: state.held ? info.label(state.held) : labels.none, tone: state.held ? "good" : "default" },
  ] satisfies (HudItem | null)[]);
}
