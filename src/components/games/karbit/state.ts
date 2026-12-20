import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { blemishOf } from "./rules";
import { none } from "./rounds";
import type { Labels, Specification } from "./types";
import { constant } from "lodash-es";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/**
 * "siap": a volley waits for Mulai. "hitung": Iman walks in (count-in).
 * "salvo": the volley plays. "timbang": a judgement waits for a plank.
 * "jeda": a short pause between rounds. "selesai": the level is over.
 */
export type Phase = "siap" | "hitung" | "salvo" | "timbang" | "jeda" | "selesai";

/** What a pointer (or the keyboard) points at: a plank or a cannon. */
export interface Target {
  readonly button?: "start" | "tempo" | "option";
  readonly option?: number;
  readonly cannon?: number;
}

export interface SessionState {
  round: number;
  phase: Phase;
  /** Beats walked in the volley (negative during the count-in). */
  beat: number;
  fired: boolean[];
  judged: boolean[];
  /** The current volley is clean and recorded. */
  isSolved: boolean;
  /** Errors in the current volley (a clean replay is needed when > 0). */
  errors: number;
  /** Options already chosen wrongly in the current judgement. */
  struck: number[];
  hover: Target | null;
  isSlow: boolean;
  karbit: number;
  misfires: number;
  misses: number;
  wrongJudge: number;
}

export function createState(specification: Specification): SessionState {
  return {
    round: 0,
    phase: "jeda",
    beat: 0,
    fired: none(specification.cannons),
    judged: none(specification.cannons),
    isSolved: false,
    errors: 0,
    struck: [],
    hover: null,
    isSlow: false,
    karbit: specification.karbit,
    misfires: 0,
    misses: 0,
    wrongJudge: 0,
  };
}

/** Clears the cannons for a fresh volley. */
export const resetVolley = (state: SessionState, width: number) =>
  Object.assign(state, { fired: none(width), judged: none(width), errors: 0, isSolved: false });

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.button === otherTarget.button &&
  target.option === otherTarget.option &&
  target.cannon === otherTarget.cannon;

export function hudItems(specification: Specification, rounds: number, state: SessionState, labels: Labels): HudItem[] {
  const { hudRound, hudKarbit, hudBlemish, hudTempo, tempoSlow, tempoNormal } = labels;
  const { stars } = specification;
  const blemish = blemishOf(state);
  const isWithinThreeStars = () => blemish <= stars[0];
  const isWithinTwoStars = () => blemish <= stars[1];
  return [
    { label: hudRound, value: `${Math.min(state.round + 1, rounds)}/${rounds}` },
    { label: hudKarbit, value: `${state.karbit}/${specification.karbit}`, tone: state.karbit <= 2 ? "bad" : "default" },
    {
      label: hudBlemish,
      value: String(blemish),
      tone: match(blemish)
        .returnType<HudItem["tone"]>()
        .when(isWithinThreeStars, constant("good"))
        .when(isWithinTwoStars, constant("warn"))
        .otherwise(constant("bad")),
    },
    { label: hudTempo, value: state.isSlow ? tempoSlow : tempoNormal },
  ];
}
