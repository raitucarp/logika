import { compact, map } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { isqrt, parse, q, type Q } from "./rat";
import type { Labels, Spec, Step } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a string of the frame (a turn) or a plaque. */
export interface Target {
  readonly turn?: number;
  readonly plaque?: string;
}

export interface Strike {
  readonly d: number;
  readonly isLow: boolean;
}

export interface SessionState {
  step: number;
  /** Settle: turns heard so far, the gate ℓ, and the pair of turns that broke a gate. */
  shown: number;
  gate: number | null;
  witness: [number, number] | null;
  /** Digits: pitches fixed so far (turn 0 is the whole part), the digit being found, its strikes. */
  locked: Q[];
  strikes: Strike[];
  cand: number | null;
  /** Pair, mix, sign, order: the chosen strings and the ones already settled. */
  left: string | null;
  right: string | null;
  picks: string[];
  settled: string[];
  /** Bisect: the upper and lower pegs after each test. */
  f: Q[];
  g: Q[];
  /** Turns used in each step (heard, struck or tested). */
  turns: number[];
  hover: Target | null;
  patience: number;
  mistakes: number;
  isBusy: boolean;
  isDone: boolean;
}

export function createState(spec: Spec): SessionState {
  const { steps } = spec;
  const fresh: SessionState = {
    step: 0,
    shown: 0,
    gate: null,
    witness: null,
    locked: [],
    strikes: [],
    cand: null,
    left: null,
    right: null,
    picks: [],
    settled: [],
    f: [],
    g: [],
    turns: map(steps, () => 0),
    hover: null,
    patience: spec.patience,
    mistakes: 0,
    isBusy: false,
    isDone: false,
  };
  return { ...fresh, ...stepStart(steps[0]) };
}

/** The fresh per-step part of the state when a step opens. */
export function stepStart(step: Step): Partial<SessionState> {
  const base: Partial<SessionState> = { gate: null, witness: null, strikes: [], cand: null, left: null, right: null, picks: [], settled: [], isBusy: false };
  return match(step)
    .with({ kind: "settle" }, ({ show }) => ({ ...base, shown: show }))
    .with({ kind: "digits" }, ({ r }) => ({ ...base, locked: [q(isqrt(BigInt(r)))] }))
    .with({ kind: "bisect" }, ({ p, q }) => ({ ...base, f: [parse(p)], g: [parse(q)] }))
    .otherwise(() => base);
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) => target?.turn === otherTarget?.turn && target?.plaque === otherTarget?.plaque;

/** Par of a step that counts turns (null for the steps without turns). */
export const parOf = (step: Step): number | null =>
  step.kind === "settle" || step.kind === "digits" || step.kind === "bisect" ? step.par : null;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudStep, hudTurns, hudMistakes, hudPatience } = labels;
  const { steps } = spec;
  const step = steps[state.step] ?? steps[0];
  const par = parOf(step);
  const used = state.turns[state.step] ?? 0;
  return compact([
    { label: hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    par === null ? null : { label: hudTurns, value: `${used}/${par}`, tone: used > par ? "warn" : "default" },
    { label: hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    { label: hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
  ] satisfies (HudItem | null)[]);
}
