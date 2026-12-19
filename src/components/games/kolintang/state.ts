import { compact, times } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { posOf, type Answer, type Counter } from "./rules";
import { fill } from "./text";
import type { Book, Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: an answer plaque or a beat of the counter-card. */
export interface Target {
  readonly plaque?: number;
  readonly beat?: number;
}

/** A plaque on the table: a value to play, an answer to Rio, or "done" while flipping. */
export type Option = { readonly kind: "value"; readonly v: number } | { readonly kind: "answer"; readonly a: Answer } | { readonly kind: "done" };

/** Rows (cards, −1 for the counter-card) lit after a move. */
export interface Flash {
  readonly rows: number[];
  readonly tone: "good" | "bad";
}

export interface SessionState {
  step: number;
  book: Book;
  counter: Counter;
  /** Lane being composed. */
  lane: number;
  /** Row of the card Rio just slipped in (null: none). */
  fresh: number | null;
  /** Row of the card that just survived its lane. */
  survived: number | null;
  tokens: number;
  options: Option[];
  /** Plaques already answered wrong in this step. */
  tried: number[];
  hover: Target | null;
  flash: Flash | null;
  patience: number;
  mistakes: number;
  wasted: number;
  isBusy: boolean;
  isDone: boolean;
}

export const emptyCounter = ({ size }: Book): Counter => times(size, () => null);

export function createState(spec: Spec): SessionState {
  return {
    step: 0,
    book: spec.book,
    counter: emptyCounter(spec.book),
    lane: 0,
    fresh: null,
    survived: null,
    tokens: 0,
    options: [],
    tried: [],
    hover: null,
    flash: null,
    patience: spec.patience,
    mistakes: 0,
    wasted: 0,
    isBusy: false,
    isDone: false,
  };
}

export const blemishOf = ({ mistakes, wasted }: SessionState) => mistakes + wasted;

export const sameTarget = (target: Target | null, otherTarget: Target | null) => !!target && !!otherTarget && target.plaque === otherTarget.plaque && target.beat === otherTarget.beat;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { steps } = spec;
  const step = steps[state.step];
  const blemish = blemishOf(state);
  const words = labels.modes[state.book.mode];
  const isComposing = step?.kind === "susun" && state.lane < state.book.size;
  return compact([
    { label: labels.hudStep, value: `${Math.min(state.step + 1, steps.length)}/${steps.length}` },
    { label: labels.hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
    { label: labels.hudBlemish, value: String(blemish), tone: match(blemish)
      .returnType<HudItem["tone"]>()
      .when(() => blemish === 0, () => "good")
      .when(() => blemish <= 2, () => "warn")
      .otherwise(() => "bad") },
    isComposing ? { label: labels.hudLane, value: fill(words.pos, { p: posOf(state.book, state.lane) }) } : null,
    step?.kind === "balik" ? { label: labels.hudTokens, value: String(state.tokens), tone: state.tokens <= 1 ? "warn" : "default" } : null,
  ] satisfies (HudItem | null)[]);
}
