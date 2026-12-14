import { compact, times } from "lodash-es";
import type { HudItem } from "../engine";
import { posOf, type Answer, type Counter } from "./rules";
import { fill } from "./text";
import type { Book, Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at: an answer plaque or a beat of the counter-card. */
export interface Target {
  plaque?: number;
  beat?: number;
}

/** A plaque on the table: a value to play, an answer to Rio, or "done" while flipping. */
export type Option = { kind: "value"; v: number } | { kind: "answer"; a: Answer } | { kind: "done" };

/** Rows (cards, −1 for the counter-card) lit after a move. */
export interface Flash {
  rows: number[];
  tone: "good" | "bad";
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
  busy: boolean;
  done: boolean;
}

export const emptyCounter = (book: Book): Counter => times(book.size, () => null);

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
    busy: false,
    done: false,
  };
}

export const blemishOf = (state: SessionState) => state.mistakes + state.wasted;

export const sameTarget = (a: Target | null, b: Target | null) => !!a && !!b && a.plaque === b.plaque && a.beat === b.beat;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const step = spec.steps[state.step];
  const blemish = blemishOf(state);
  const words = labels.modes[state.book.mode];
  const composing = step?.kind === "susun" && state.lane < state.book.size;
  return compact([
    { label: labels.hudStep, value: `${Math.min(state.step + 1, spec.steps.length)}/${spec.steps.length}` },
    { label: labels.hudPatience, value: `${state.patience}/${spec.patience}`, tone: state.patience <= 1 ? "bad" : "default" },
    { label: labels.hudBlemish, value: String(blemish), tone: blemish === 0 ? "good" : blemish <= 2 ? "warn" : "bad" },
    composing ? { label: labels.hudLane, value: fill(words.pos, { p: posOf(state.book, state.lane) }) } : null,
    step?.kind === "balik" ? { label: labels.hudTokens, value: String(state.tokens), tone: state.tokens <= 1 ? "warn" : "default" } : null,
  ] satisfies (HudItem | null)[]);
}
