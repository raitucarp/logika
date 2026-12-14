import { compact, map, range, sumBy } from "lodash-es";
import type { HudItem } from "../engine";
import type { Known } from "./clues";
import { matrixOf, type Answer, type Matrix } from "./rules";
import { fill } from "./text";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a cell (row −1 is Ā or D) or a plaque. */
export interface Target {
  row?: number;
  col?: number;
  plaque?: number;
}

/** A plaque: a clue card, an answer to Mpok Romlah, "impossible", a list card or a riddle answer. */
export type Option =
  | { kind: "clue"; i: number }
  | { kind: "answer"; a: Answer }
  | { kind: "mustahil" }
  | { kind: "card"; i: number }
  | { kind: "pilih"; i: number };

/** Phases inside a step: counting (hand out the cards, then find Ā) and trapping (build D, find D's card, find its twin). */
export type Phase = "main" | "kartu" | "sisa" | "d" | "x" | "kembar";

/** Cells and plaques lit after a move. */
export interface Flash {
  cells: [number, number][];
  plaques: number[];
  tone: "good" | "bad";
}

export interface SessionState {
  step: number;
  /** The guest lists in play (trying and writing change them). */
  truth: Matrix;
  /** What the board shows of the lists. */
  known: Known;
  /** Decided houses: is x on its own list? (null: not yet). */
  diag: (boolean | null)[];
  /** Seals opened in this step (indices of the step's clues). */
  opened: number[];
  par: number;
  phase: Phase;
  /** Counting: the house whose card is wanted; cards handed out so far. */
  turn: number;
  handed: number[];
  /** Trapping: cards that put their house into D, and D so far. */
  fed: number[];
  dSet: number[];
  /** The claimed row while unmasking (−1: a far house), and whether it fell. */
  claim: number | null;
  unmasked: boolean;
  options: Option[];
  tried: number[];
  hover: Target | null;
  flash: Flash | null;
  trust: number;
  mistakes: number;
  guesses: number;
  extra: number;
  busy: boolean;
  done: boolean;
}

export const blankKnown = (n: number): Known => map(range(n), () => map(range(n), () => null));

export function createState(spec: Spec): SessionState {
  const n = spec.tags.length;
  return {
    step: 0,
    truth: matrixOf(spec.lists, n),
    known: blankKnown(n),
    diag: map(range(n), () => null),
    opened: [],
    par: 0,
    phase: "main",
    turn: 0,
    handed: [],
    fed: [],
    dSet: [],
    claim: null,
    unmasked: false,
    options: [],
    tried: [],
    hover: null,
    flash: null,
    trust: spec.trust,
    mistakes: 0,
    guesses: 0,
    extra: 0,
    busy: false,
    done: false,
  };
}

export const blemishOf = (state: SessionState) => state.mistakes + state.guesses + state.extra;

export const sameTarget = (a: Target | null, b: Target | null) => !!a && !!b && a.row === b.row && a.col === b.col && a.plaque === b.plaque;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const step = spec.steps[state.step];
  const blemish = blemishOf(state);
  const sealed = step?.kind === "tebak" ? sumBy(step.clues ?? [], (c) => (c.sealed ? 1 : 0)) : 0;
  return compact([
    { label: labels.hudStep, value: `${Math.min(state.step + 1, spec.steps.length)}/${spec.steps.length}` },
    { label: labels.hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: labels.hudBlemish, value: String(blemish), tone: blemish === 0 ? "good" : blemish <= 2 ? "warn" : "bad" },
    sealed > 0
      ? { label: labels.hudSeals, value: fill(labels.hudSealsValue, { o: state.opened.length, p: state.par }), tone: state.opened.length > state.par ? "warn" : "default" }
      : null,
  ] satisfies (HudItem | null)[]);
}
