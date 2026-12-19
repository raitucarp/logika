import { find, findIndex, includes, map, some, sortBy } from "lodash-es";
import { balance, sameSlip } from "./slips";
import type { Slip, Spec } from "./types";

/**
 * The state of the hall floor (pure data) and the questions asked of it.
 * A crate's slip is where it stands. `base` is the class index of the slip
 * as the boat really landed it; `drift` is how far straight pushes have
 * moved it off that class (honest crates have drift 0).
 */

export type Origin = "hall" | "shed" | "merge" | "machine";

export interface Crate {
  readonly id: string;
  readonly at: Slip;
  /** The slip as it came into the hall (landed, written, added or multiplied). */
  readonly born: Slip;
  readonly base: number;
  readonly drift: number;
  readonly origin: Origin;
}

export interface Board {
  readonly wahyu: Slip;
  readonly crates: Crate[];
  /** Far stalls (indices into `spec.far`) that received their crate. */
  readonly filled: number[];
  /** Shed crates still waiting (indices into `spec.shed`). */
  readonly shed: number[];
  /** Class indices of the crates loaded at the quay, in loading order. */
  readonly loaded: number[];
  /** Counter for the ids of crates made during play. */
  readonly made: number;
}

export function initialBoard(spec: Spec): Board {
  const { wahyu, crates } = spec;
  return {
    wahyu,
    crates: map(crates, ({ id, at }) => ({ id, at, born: at, base: balance(at), drift: 0, origin: "hall" })),
    filled: [],
    shed: map(spec.shed ?? [], (_, index) => index),
    loaded: [],
    made: 0,
  };
}

/** Inside the visible window of the hall. */
export const inWindow = ({ cols, rows }: Spec, slip: Slip) => slip[0] >= 0 && slip[1] >= 0 && slip[0] < cols && slip[1] < rows;

/** Beyond the far edges (the hall goes on there, out of sight). */
export const beyond = (spec: Spec, slip: Slip) => slip[0] >= 0 && slip[1] >= 0 && !inWindow(spec, slip);

/** Where Wahyu may stand: the window and the quay walkway just below it. */
export const walkable = ({ cols, rows }: Spec, slip: Slip) => slip[0] >= -1 && slip[1] >= -1 && slip[0] < cols && slip[1] < rows;

export const onWalkway = (slip: Slip) => slip[0] === -1 || slip[1] === -1;

export const crateAt = ({ crates }: Board, slip: Slip) => find(crates, ({ at }) => sameSlip(at, slip));
export const pillarAt = ({ pillars }: Spec, slip: Slip) => some(pillars ?? [], (candidateSlip) => sameSlip(candidateSlip, slip));
export const machineAt = ({ machines }: Spec, slip: Slip) => find(machines ?? [], ({ at }) => sameSlip(at, slip));

/** A tile nothing stands on (Wahyu, crates, pillars, machines). */
export const free = (spec: Spec, board: Board, slip: Slip) =>
  !crateAt(board, slip) && !pillarAt(spec, slip) && !machineAt(spec, slip) && !sameSlip(board.wahyu, slip);

/** The last tile of a class's diagonal inside the window, where its aisle leaves for the far stalls. */
export function laneExit(spec: Spec, index: number): Slip | null {
  const { cols, rows } = spec;
  const top: Slip = index >= cols - rows ? [cols - 1, cols - 1 - index] : [rows - 1 + index, rows - 1];
  return inWindow(spec, top) ? top : null;
}

/** The far stall (index) waiting for a class, if any. */
export const farFor = ({ far }: Spec, { filled }: Board, index: number) =>
  findIndex(far ?? [], (slip, position) => balance(slip) === index && !includes(filled, position));

/** A pad holds an honest crate (its slip is the pad's, its class never shifted). */
export const padDone = ({ crates }: Board, pad: Slip) => some(crates, ({ at, drift }) => sameSlip(at, pad) && drift === 0);

export function solved(spec: Spec, board: Board) {
  const { crates, filled } = board;
  const { goal, pads, far } = spec;
  if (goal === "quay") return crates.length === 0 && board.shed.length === 0;
  return (pads ?? []).every((slip) => padDone(board, slip)) && filled.length === (far ?? []).length;
}

/** A canonical key of a board, for the solver and for spotting repeats. */
export const boardKey = (board: Board) =>
  `${board.wahyu.join(",")}|${sortBy(map(board.crates, ({ at, drift, base }) => `${at.join(",")}:${drift}:${base}`)).join(";")}|${board.filled.join(",")}|${board.shed.join(",")}|${board.loaded.length}`;
