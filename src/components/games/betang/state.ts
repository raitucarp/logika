import { compact } from "lodash-es";
import type { HudItem } from "../engine";
import type { Labels, Spec } from "./types";

/** Shared session state (kept when the betang is rebuilt for a turned screen), what the pointer can reach, and the HUD. */

export interface Target {
  tile?: string;
  slot?: number;
  start?: boolean;
  btn?: string;
  opt?: number;
  chip?: number;
  door?: number;
  stair?: boolean;
}

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.tile === b.tile && a.slot === b.slot && a.start === b.start && a.btn === b.btn && a.opt === b.opt && a.chip === b.chip && a.door === b.door && a.stair === b.stair;

export type Phase = "edit" | "run" | "ask" | "judge";

/** A chip of the roll-call ribbon: the door called at that turn (null: nobody), and how it is marked. */
export interface Chip {
  door: number | null;
  mark: "plain" | "repeat" | "bad";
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
  ask: { i: number; options: number[]; answer: number; door: number } | null;
  /** The program that passed (asked about). */
  passed: { start: number | "last" | null; tiles: string[] } | null;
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
  busy: boolean;
  done: boolean;
}

export const createState = (spec: Spec): SessionState => ({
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
  lamps: spec.lamps,
  mistakes: 0,
  over: 0,
  hover: null,
  busy: false,
  done: false,
});

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const r = spec.rounds[state.round];
  const program = r?.kind === "program" ? r : null;
  return compact([
    { label: labels.hudLamps, value: `${state.lamps}/${spec.lamps}`, tone: state.lamps <= 1 ? "bad" : "default" },
    { label: labels.hudRound, value: `${Math.min(state.round + 1, spec.rounds.length)}/${spec.rounds.length}` },
    program ? { label: labels.hudPieces, value: `${state.program.length}/${program.par}`, tone: state.program.length > program.par ? "warn" : "default" } : null,
    program && state.repeats !== null ? { label: labels.hudRepeats, value: String(state.repeats), tone: state.repeats > 0 && !program.repeatsOk ? "warn" : "default" } : null,
  ] satisfies (HudItem | null)[]);
}
