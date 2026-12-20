import { constant, filter } from "lodash-es";
import { match } from "ts-pattern";
import type { HudItem } from "../engine";
import { initialBoard, padDone, type Board } from "./board";
import type { Checked, Tally } from "./checks";
import type { Labels, Slip, Specification } from "./types";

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
  readonly shedNumber?: number;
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

export function createState(specification: Specification): SessionState {
  return {
    board: initialBoard(specification),
    history: [],
    tally: { moves: 0, ink: 0, mistakes: 0, checks: 0 },
    trust: specification.trust,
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
export function padsCount(specification: Specification, board: Board) {
  const pads = specification.pads ?? [];
  const isPadDone = (slip: Slip) => padDone(board, slip);
  return {
    done: filter(pads, isPadDone).length + board.filled.length,
    total: pads.length + (specification.far ?? []).length,
  };
}

const whenMovesAboveTargetMoves = () => "warn" as const;
const whenNearLimit = () => "bad" as const;
const otherwiseTone = () => "default" as const;

export function hudItems(specification: Specification, state: SessionState, labels: Labels): HudItem[] {
  const { hudLoaded, hudPads, hudMoves, hudInk, hudChecks, hudTrust } = labels;
  const { crates, targetMoves, limit } = specification;
  const { tally, board } = state;
  const goal =
    specification.goal === "quay"
      ? {
          label: hudLoaded,
          value: `${board.loaded.length}/${crates.length + (specification.shed ?? []).length}`,
          tone: "default" as const,
        }
      : (() => {
          const padCounts = padsCount(specification, board);
          return {
            label: hudPads,
            value: `${padCounts.done}/${padCounts.total}`,
            tone: padCounts.done === padCounts.total ? ("good" as const) : ("default" as const),
          };
        })();
  return [
    goal,
    {
      label: hudMoves,
      value: `${tally.moves}/${targetMoves}`,
      tone: match(tally)
        .when(constant(tally.moves > targetMoves), whenMovesAboveTargetMoves)
        .when(constant(tally.moves > limit - 10), whenNearLimit)
        .otherwise(otherwiseTone),
    },
    {
      label: hudInk,
      value: `${tally.ink}/${specification.ink}`,
      tone: tally.ink > specification.ink ? "warn" : "default",
    },
    {
      label: hudChecks,
      value: `${tally.checks}/${specification.checks}`,
      tone: tally.checks > specification.checks ? "warn" : "default",
    },
    { label: hudTrust, value: `${state.trust}/${specification.trust}`, tone: state.trust <= 1 ? "bad" : "default" },
  ];
}
