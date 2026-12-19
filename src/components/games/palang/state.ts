import { compact, map, range, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import type { Known } from "./clues";
import { matrixOf, type Answer, type Matrix } from "./rules";
import { fill } from "./text";
import type { Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: a cell (row −1 is Ā or D) or a plaque. */
export interface Target {
  readonly row?: number;
  readonly col?: number;
  readonly plaque?: number;
}

/** A plaque: a clue card, an answer to Mpok Romlah, "impossible", a list card or a riddle answer. */
export type Option =
  | { readonly kind: "clue"; readonly i: number }
  | { readonly kind: "answer"; readonly a: Answer }
  | { readonly kind: "mustahil" }
  | { readonly kind: "card"; readonly i: number }
  | { readonly kind: "pilih"; readonly i: number };

/** Phases inside a step: counting (hand out the cards, then find Ā) and trapping (build D, find D's card, find its twin). */
export type Phase = "main" | "kartu" | "sisa" | "d" | "x" | "kembar";

/** Cells and plaques lit after a move. */
export interface Flash {
  readonly cells: [number, number][];
  readonly plaques: number[];
  readonly tone: "good" | "bad";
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
  isUnmasked: boolean;
  options: Option[];
  tried: number[];
  hover: Target | null;
  flash: Flash | null;
  trust: number;
  mistakes: number;
  guesses: number;
  extra: number;
  isBusy: boolean;
  isDone: boolean;
}

export const blankKnown = (n: number): Known => map(range(n), () => map(range(n), () => null));

export function createState(spec: Spec): SessionState {
  const { tags, lists } = spec;
  const n = tags.length;
  return {
    step: 0,
    truth: matrixOf(lists, n),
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
    isUnmasked: false,
    options: [],
    tried: [],
    hover: null,
    flash: null,
    trust: spec.trust,
    mistakes: 0,
    guesses: 0,
    extra: 0,
    isBusy: false,
    isDone: false,
  };
}

export const blemishOf = ({ mistakes, guesses, extra }: SessionState) => mistakes + guesses + extra;

export const sameTarget = (target: Target | null, otherTarget: Target | null) => !!target && !!otherTarget && target.row === otherTarget.row && target.col === otherTarget.col && target.plaque === otherTarget.plaque;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { steps } = spec;
  const step = steps[state.step];
  const blemish = blemishOf(state);
  const sealed = step?.kind === "tebak" ? sumBy(step.clues ?? [], (clueCard) => (clueCard.sealed ? 1 : 0)) : 0;
  return compact([
    { label: labels.hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    { label: labels.hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
    { label: labels.hudBlemish, value: String(blemish), tone: match(blemish)
      .returnType<"good" | "bad" | "default" | "warn" | undefined>()
      .when(() => blemish === 0, () => "good")
      .when(() => blemish <= 2, () => "warn")
      .otherwise(() => "bad") },
    sealed > 0
      ? { label: labels.hudSeals, value: fill(labels.hudSealsValue, { o: state.opened.length, p: state.par }), tone: state.opened.length > state.par ? "warn" : "default" }
      : null,
  ] satisfies (HudItem | null)[]);
}
