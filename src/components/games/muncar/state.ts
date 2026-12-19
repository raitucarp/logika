import { filter } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { initialBoard, padDone, type Board } from "./board";
import type { Checked, Tally } from "./checks";
import type { Labels, Slip, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  readonly tile?: Slip;
  readonly plaque?: string;
  readonly shed?: number;
  readonly far?: number;
}

/** A thing picked for a check: a slip, or a bare shed number (not a slip at all). */
export interface CheckItem {
  readonly slip: Slip | null;
  readonly n?: number;
  /** Where the answer floats up (slip position, or the shed). */
  readonly at: Slip;
}

export interface SessionState {
  board: Board;
  /** Boards before each action, for undo. */
  history: Board[];
  readonly tally: Tally;
  trust: number;
  /** Check mode, with the first item once picked. */
  checking: { readonly first: CheckItem | null } | null;
  log: Checked[];
  /** The shed crate waiting to be written as a slip. */
  shedPick: number | null;
  hover: Target | null;
  /** Taught once per level. */
  readonly told: { shouldKeep: boolean; canUndo: boolean };
  isBellWarned: boolean;
  isBusy: boolean;
  isDone: boolean;
}

export function createState(spec: Spec): SessionState {
  return {
    board: initialBoard(spec),
    history: [],
    tally: { moves: 0, ink: 0, mistakes: 0, checks: 0 },
    trust: spec.trust,
    checking: null,
    log: [],
    shedPick: null,
    hover: null,
    told: { shouldKeep: false, canUndo: false },
    isBellWarned: false,
    isBusy: false,
    isDone: false,
  };
}

/** Pads with an honest crate and far stalls filled, out of all of them. */
export function padsCount(spec: Spec, board: Board) {
  const pads = spec.pads ?? [];
  return { done: filter(pads, (slip) => padDone(board, slip)).length + board.filled.length, total: pads.length + (spec.far ?? []).length };
}

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { hudLoaded, hudPads, hudMoves, hudInk, hudChecks, hudTrust } = labels;
  const { crates, par, limit } = spec;
  const { tally, board } = state;
  const goal = spec.goal === "quay"
    ? { label: hudLoaded, value: `${board.loaded.length}/${crates.length + (spec.shed ?? []).length}`, tone: "default" as const }
    : (() => {
        const c = padsCount(spec, board);
        return { label: hudPads, value: `${c.done}/${c.total}`, tone: c.done === c.total ? ("good" as const) : ("default" as const) };
      })();
  return [
    goal,
    { label: hudMoves, value: `${tally.moves}/${par}`, tone: match(tally)
      .when(() => tally.moves > par, () => "warn" as const)
      .when(() => tally.moves > limit - 10, () => "bad" as const)
      .otherwise(() => "default" as const) },
    { label: hudInk, value: `${tally.ink}/${spec.ink}`, tone: tally.ink > spec.ink ? "warn" : "default" },
    { label: hudChecks, value: `${tally.checks}/${spec.checks}`, tone: tally.checks > spec.checks ? "warn" : "default" },
    { label: hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
  ];
}
