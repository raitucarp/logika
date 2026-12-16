import { compact, map } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { isqrt, parse, q, type Q } from "./rat";
import type { Labels, Spec, Step } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a string of the frame (a turn) or a plaque. */
export interface Target {
  turn?: number;
  plaque?: string;
}

export interface Strike {
  d: number;
  low: boolean;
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
  busy: boolean;
  done: boolean;
}

export function createState(spec: Spec): SessionState {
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
    turns: map(spec.steps, () => 0),
    hover: null,
    patience: spec.patience,
    mistakes: 0,
    busy: false,
    done: false,
  };
  return { ...fresh, ...stepStart(spec.steps[0]) };
}

/** The fresh per-step part of the state when a step opens. */
export function stepStart(step: Step): Partial<SessionState> {
  const base: Partial<SessionState> = { gate: null, witness: null, strikes: [], cand: null, left: null, right: null, picks: [], settled: [], busy: false };
  return match(step)
    .with({ kind: "settle" }, (s) => ({ ...base, shown: s.show }))
    .with({ kind: "digits" }, (s) => ({ ...base, locked: [q(isqrt(BigInt(s.r)))] }))
    .with({ kind: "bisect" }, (s) => ({ ...base, f: [parse(s.p)], g: [parse(s.q)] }))
    .otherwise(() => base);
}

export const sameTarget = (x: Target | null, y: Target | null) => x?.turn === y?.turn && x?.plaque === y?.plaque;

/** Par of a step that counts turns (null for the steps without turns). */
export const parOf = (step: Step): number | null =>
  step.kind === "settle" || step.kind === "digits" || step.kind === "bisect" ? step.par : null;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const step = spec.steps[state.step] ?? spec.steps[0];
  const par = parOf(step);
  const used = state.turns[state.step] ?? 0;
  return compact([
    { label: labels.hudStep, value: `${Math.min(state.step + 1, spec.steps.length)}/${spec.steps.length}` },
    par === null ? null : { label: labels.hudTurns, value: `${used}/${par}`, tone: used > par ? "warn" : "default" },
    { label: labels.hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    { label: labels.hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
  ] satisfies (HudItem | null)[]);
}
