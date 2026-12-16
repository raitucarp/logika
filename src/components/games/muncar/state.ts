import { filter } from "lodash-es";
import type { HudItem } from "../engine";
import { initialBoard, padDone, type Board } from "./board";
import type { Checked, Tally } from "./checks";
import type { Labels, Slip, Spec } from "./types";

/** Mutable session state (lives in the session closure) and the HUD built from it. */

/** What a pointer (or the keyboard) can point at. */
export interface Target {
  tile?: Slip;
  plaque?: string;
  shed?: number;
  far?: number;
}

/** A thing picked for a check: a slip, or a bare shed number (not a slip at all). */
export interface CheckItem {
  slip: Slip | null;
  n?: number;
  /** Where the answer floats up (slip position, or the shed). */
  at: Slip;
}

export interface SessionState {
  board: Board;
  /** Boards before each action, for undo. */
  history: Board[];
  tally: Tally;
  trust: number;
  /** Check mode, with the first item once picked. */
  checking: { first: CheckItem | null } | null;
  log: Checked[];
  /** The shed crate waiting to be written as a slip. */
  shedPick: number | null;
  hover: Target | null;
  /** Taught once per level. */
  told: { keep: boolean; undo: boolean };
  bellWarned: boolean;
  busy: boolean;
  done: boolean;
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
    told: { keep: false, undo: false },
    bellWarned: false,
    busy: false,
    done: false,
  };
}

/** Pads with an honest crate and far stalls filled, out of all of them. */
export function padsCount(spec: Spec, board: Board) {
  const pads = spec.pads ?? [];
  return { done: filter(pads, (p) => padDone(board, p)).length + board.filled.length, total: pads.length + (spec.far ?? []).length };
}

export function hudItems(spec: Spec, state: SessionState, labels: Labels): HudItem[] {
  const { tally, board } = state;
  const goal = spec.goal === "quay"
    ? { label: labels.hudLoaded, value: `${board.loaded.length}/${spec.crates.length + (spec.shed ?? []).length}`, tone: "default" as const }
    : (() => {
        const c = padsCount(spec, board);
        return { label: labels.hudPads, value: `${c.done}/${c.total}`, tone: c.done === c.total ? ("good" as const) : ("default" as const) };
      })();
  return [
    goal,
    { label: labels.hudMoves, value: `${tally.moves}/${spec.par}`, tone: tally.moves > spec.par ? "warn" : tally.moves > spec.limit - 10 ? "bad" : "default" },
    { label: labels.hudInk, value: `${tally.ink}/${spec.ink}`, tone: tally.ink > spec.ink ? "warn" : "default" },
    { label: labels.hudChecks, value: `${tally.checks}/${spec.checks}`, tone: tally.checks > spec.checks ? "warn" : "default" },
    { label: labels.hudTrust, value: `${state.trust}/${spec.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
  ];
}
