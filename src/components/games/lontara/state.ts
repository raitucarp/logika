import { compact } from "lodash-es";
import type { HudItem } from "../engine";
import type { Dict, Labels, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  readonly sign?: string;
  readonly card?: string;
  readonly button?: "uji" | "mustahil";
}

/** Signs and spellings lit after a test or a verdict. */
export interface Flash {
  readonly signs: string[];
  readonly cards: string[];
  readonly tone: "bad" | "good";
}

export interface SessionState {
  round: number;
  /** The reverse dictionary being written (spelling → sign). */
  dict: Dict;
  /** The dictionary the letter opened with. */
  before: Dict;
  /** The dictionary the previous letter passed with (for comparing left and right inverses). */
  passed: Dict;
  /** A picked sign or spelling waiting for its partner. */
  selected: { readonly sign?: string; readonly card?: string } | null;
  hover: Target | null;
  /** Entries written in this letter, the fewest that do it, and entries beyond par in finished letters. */
  entries: number;
  par: number;
  extra: number;
  /** Failed tests, wrong verdicts and missed tides. */
  readonly wasted: number;
  readonly mistakes: number;
  readonly late: number;
  ink: number;
  /** Seconds before the tide turns (null: no hurry). */
  tide: number | null;
  flash: Flash | null;
  isBusy: boolean;
  isDone: boolean;
}

export const createState = ({ ink, tide }: Spec): SessionState => ({
  round: 0,
  dict: {},
  before: {},
  passed: {},
  selected: null,
  hover: null,
  entries: 0,
  par: 0,
  extra: 0,
  wasted: 0,
  mistakes: 0,
  late: 0,
  ink,
  tide: tide ?? null,
  flash: null,
  isBusy: false,
  isDone: false,
});

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.sign === otherTarget.sign && target.card === otherTarget.card && target.button === otherTarget.button;

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudRound, hudInk, hudEntries, hudTide } = labels;
  const tide = state.tide === null ? null : Math.ceil(state.tide);
  return compact([
    { label: hudRound, value: `${state.round + 1}/${spec.rounds.length}` },
    { label: hudInk, value: `${state.ink}/${spec.ink}`, tone: state.ink <= 1 ? "bad" : "default" },
    { label: hudEntries, value: `${state.entries}/${state.par}`, tone: state.entries > state.par ? "warn" : "default" },
    tide === null ? null : { label: hudTide, value: String(tide), tone: tide <= 10 ? "warn" : "default" },
  ] satisfies (HudItem | null)[]);
}
