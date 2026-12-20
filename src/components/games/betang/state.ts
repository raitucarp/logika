import { compact } from "lodash-es";
import type { HudItem } from "../engine";
import type { Labels, Specification } from "./types";

/** Shared session state (kept when the betang is rebuilt for a turned screen), what the pointer can reach, and the HUD. */

export interface Target {
  readonly tile?: string;
  readonly slot?: number;
  readonly start?: boolean;
  readonly button?: string;
  readonly optionIndex?: number;
  readonly chip?: number;
  readonly door?: number;
  readonly stair?: boolean;
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.tile === otherTarget.tile &&
  target.slot === otherTarget.slot &&
  target.start === otherTarget.start &&
  target.button === otherTarget.button &&
  target.optionIndex === otherTarget.optionIndex &&
  target.chip === otherTarget.chip &&
  target.door === otherTarget.door &&
  target.stair === otherTarget.stair;

export type Phase = "edit" | "run" | "ask" | "judge";

/** A chip of the roll-call ribbon: the door called at that turn (null: nobody), and how it is marked. */
export interface Chip {
  readonly door: number | null;
  readonly mark: "plain" | "repeat" | "bad";
}

export interface SessionState {
  round: number;
  phase: Phase;
  /** Tile ids in the program row. */
  program: string[];
  /** Index into the round's start choices. */
  start: number;
  /** The roll call of the last run, as shown. */
  chips: Chip[];
  /** What follows the shown chips: more turns, the end of a finite list, or nothing yet. */
  tail: "more" | "end" | "wait" | "none";
  /** First turn of each door in the last run (for notes). */
  turns: Record<number, number>;
  /** Doors called so far in the run (their doors stand open). */
  called: number[];
  /** Question being asked after a good run. */
  ask: { readonly askIndex: number; readonly options: number[]; readonly answer: number; readonly door: number } | null;
  /** The program that passed (asked about). */
  passed: { readonly start: number | "last" | null; readonly tiles: string[] } | null;
  /** Failed runs in this round (the round's hint joins the second one). */
  fails: number;
  /** Repeats among the shown turns of the last good run. */
  repeats: number | null;
  /** The door Tingang faces. */
  focus: number;
  lamps: number;
  mistakes: number;
  over: number;
  hover: Target | null;
  isBusy: boolean;
  isDone: boolean;
}

export const createState = ({ lamps }: Specification): SessionState => ({
  round: 0,
  phase: "edit",
  program: [],
  start: 0,
  chips: [],
  tail: "wait",
  turns: {},
  called: [],
  ask: null,
  passed: null,
  fails: 0,
  repeats: null,
  focus: 0,
  lamps,
  mistakes: 0,
  over: 0,
  hover: null,
  isBusy: false,
  isDone: false,
});

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { rounds } = specification;
  const round = rounds[state.round];
  const program = round?.kind === "program" ? round : null;
  return compact([
    {
      label: labels.hudLamps,
      value: `${state.lamps}/${specification.lamps}`,
      tone: state.lamps <= 1 ? "bad" : "default",
    },
    { label: labels.hudRound, value: `${Math.min(state.round + 1, rounds.length)}/${rounds.length}` },
    program
      ? {
          label: labels.hudPieces,
          value: `${state.program.length}/${program.fewestTiles}`,
          tone: state.program.length > program.fewestTiles ? "warn" : "default",
        }
      : null,
    program && state.repeats !== null
      ? {
          label: labels.hudRepeats,
          value: String(state.repeats),
          tone: state.repeats > 0 && !program.repeatsOk ? "warn" : "default",
        }
      : null,
  ] satisfies (HudItem | null)[]);
}
