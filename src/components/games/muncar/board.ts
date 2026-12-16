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
  id: string;
  at: Slip;
  /** The slip as it came into the hall (landed, written, added or multiplied). */
  born: Slip;
  base: number;
  drift: number;
  origin: Origin;
}

export interface Board {
  wahyu: Slip;
  crates: Crate[];
  /** Far stalls (indices into `spec.far`) that received their crate. */
  filled: number[];
  /** Shed crates still waiting (indices into `spec.shed`). */
  shed: number[];
  /** Class indices of the crates loaded at the quay, in loading order. */
  loaded: number[];
  /** Counter for the ids of crates made during play. */
  made: number;
}

export function initialBoard(spec: Spec): Board {
  return {
    wahyu: spec.wahyu,
    crates: map(spec.crates, (c) => ({ id: c.id, at: c.at, born: c.at, base: balance(c.at), drift: 0, origin: "hall" as Origin })),
    filled: [],
    shed: map(spec.shed ?? [], (_, i) => i),
    loaded: [],
    made: 0,
  };
}

/** Inside the visible window of the hall. */
export const inWindow = (spec: Spec, s: Slip) => s[0] >= 0 && s[1] >= 0 && s[0] < spec.cols && s[1] < spec.rows;

/** Beyond the far edges (the hall goes on there, out of sight). */
export const beyond = (spec: Spec, s: Slip) => s[0] >= 0 && s[1] >= 0 && !inWindow(spec, s);

/** Where Wahyu may stand: the window and the quay walkway just below it. */
export const walkable = (spec: Spec, s: Slip) => s[0] >= -1 && s[1] >= -1 && s[0] < spec.cols && s[1] < spec.rows;

export const onWalkway = (s: Slip) => s[0] === -1 || s[1] === -1;

export const crateAt = (board: Board, s: Slip) => find(board.crates, (c) => sameSlip(c.at, s));
export const pillarAt = (spec: Spec, s: Slip) => some(spec.pillars ?? [], (p) => sameSlip(p, s));
export const machineAt = (spec: Spec, s: Slip) => find(spec.machines ?? [], (m) => sameSlip(m.at, s));

/** A tile nothing stands on (Wahyu, crates, pillars, machines). */
export const free = (spec: Spec, board: Board, s: Slip) =>
  !crateAt(board, s) && !pillarAt(spec, s) && !machineAt(spec, s) && !sameSlip(board.wahyu, s);

/** The last tile of a class's diagonal inside the window, where its aisle leaves for the far stalls. */
export function laneExit(spec: Spec, index: number): Slip | null {
  const top: Slip = index >= spec.cols - spec.rows ? [spec.cols - 1, spec.cols - 1 - index] : [spec.rows - 1 + index, spec.rows - 1];
  return inWindow(spec, top) ? top : null;
}

/** The far stall (index) waiting for a class, if any. */
export const farFor = (spec: Spec, board: Board, index: number) =>
  findIndex(spec.far ?? [], (f, i) => balance(f) === index && !includes(board.filled, i));

/** A pad holds an honest crate (its slip is the pad's, its class never shifted). */
export const padDone = (board: Board, pad: Slip) => some(board.crates, (c) => sameSlip(c.at, pad) && c.drift === 0);

export function solved(spec: Spec, board: Board) {
  if (spec.goal === "quay") return board.crates.length === 0 && board.shed.length === 0;
  return (spec.pads ?? []).every((p) => padDone(board, p)) && board.filled.length === (spec.far ?? []).length;
}

/** A canonical key of a board, for the solver and for spotting repeats. */
export const boardKey = (b: Board) =>
  `${b.wahyu.join(",")}|${sortBy(map(b.crates, (c) => `${c.at.join(",")}:${c.drift}:${c.base}`)).join(";")}|${b.filled.join(",")}|${b.shed.join(",")}|${b.loaded.length}`;
