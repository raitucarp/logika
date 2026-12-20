import { compact, constant, map } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { integerSquareRoot, parse, rationalOf, type Rational } from "./rational";
import type { Labels, Specification, Step, SettleStep, DigitsStep, BisectStep } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a string of the frame (a turn) or a plaque. */
export interface Target {
  readonly turn?: number;
  readonly plaque?: string;
}

export interface Strike {
  readonly digit: number;
  readonly isLow: boolean;
}

export interface SessionState {
  step: number;
  /** Settle: turns heard so far, the gate ℓ, and the pair of turns that broke a gate. */
  shown: number;
  gate: number | null;
  witness: [number, number] | null;
  /** Digits: pitches fixed so far (turn 0 is the whole part), the digit being found, its strikes. */
  locked: Rational[];
  strikes: Strike[];
  candidateDigit: number | null;
  /** Pair, mix, sign, order: the chosen strings and the ones already settled. */
  left: string | null;
  right: string | null;
  picks: string[];
  settled: string[];
  /** Bisect: the upper and lower pegs after each test. */
  upperPegs: Rational[];
  lowerPegs: Rational[];
  /** Turns used in each step (heard, struck or tested). */
  turns: number[];
  hover: Target | null;
  patience: number;
  mistakes: number;
  isBusy: boolean;
  isDone: boolean;
}

export function createState(specification: Specification): SessionState {
  const { steps } = specification;
  const fresh: SessionState = {
    step: 0,
    shown: 0,
    gate: null,
    witness: null,
    locked: [],
    strikes: [],
    candidateDigit: null,
    left: null,
    right: null,
    picks: [],
    settled: [],
    upperPegs: [],
    lowerPegs: [],
    turns: map(steps, constant(0)),
    hover: null,
    patience: specification.patience,
    mistakes: 0,
    isBusy: false,
    isDone: false,
  };
  return { ...fresh, ...stepStart(steps[0]) };
}

/** The fresh per-step part of the state when a step opens. */
export function stepStart(step: Step): Partial<SessionState> {
  const base: Partial<SessionState> = {
    gate: null,
    witness: null,
    strikes: [],
    candidateDigit: null,
    left: null,
    right: null,
    picks: [],
    settled: [],
    isBusy: false,
  };
  const whenSettle = ({ show }: SettleStep) => ({ ...base, shown: show });
  const whenDigits = ({ radicand }: DigitsStep) => ({
    ...base,
    locked: [rationalOf(integerSquareRoot(BigInt(radicand)))],
  });
  const whenBisect = ({ upperStart, lowerStart }: BisectStep) => ({
    ...base,
    upperPegs: [parse(upperStart)],
    lowerPegs: [parse(lowerStart)],
  });
  return match(step)
    .with({ kind: "settle" }, whenSettle)
    .with({ kind: "digits" }, whenDigits)
    .with({ kind: "bisect" }, whenBisect)
    .otherwise(constant(base));
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  target?.turn === otherTarget?.turn && target?.plaque === otherTarget?.plaque;

/** Par of a step that counts turns (null for the steps without turns). */
export const parentOf = (step: Step): number | null =>
  step.kind === "settle" || step.kind === "digits" || step.kind === "bisect" ? step.par : null;

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudStep, hudTurns, hudMistakes, hudPatience } = labels;
  const { steps } = specification;
  const step = steps[state.step] ?? steps[0];
  const parent = parentOf(step);
  const used = state.turns[state.step] ?? 0;
  return compact([
    { label: hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    parent === null ? null : { label: hudTurns, value: `${used}/${parent}`, tone: used > parent ? "warn" : "default" },
    { label: hudMistakes, value: String(state.mistakes), tone: state.mistakes === 0 ? "good" : "warn" },
    {
      label: hudPatience,
      value: `${state.patience}/${specification.patience}`,
      tone: state.patience <= 1 ? "bad" : "default",
    },
  ] satisfies (HudItem | null)[]);
}
