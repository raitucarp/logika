import { find, findIndex, includes, map, some, sortBy } from "lodash-es";
import { balance, sameSlip } from "./slips";
import type { Slip, Specification, CrateSpecification, MachineSpecification } from "./types";

interface CreateCrateResult {
  id: string;
  at: Slip;
  born: Slip;
  base: number;
  drift: number;
  origin: "hall";
}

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

const readIndex = (_: number, index: number): number => index;

export function initialBoard(specification: Specification): Board {
  const { wahyu, crates } = specification;
  const createCrate = ({ id, at }: CrateSpecification): CreateCrateResult => ({
    id,
    at,
    born: at,
    base: balance(at),
    drift: 0,
    origin: "hall",
  });
  return {
    wahyu,
    crates: map(crates, createCrate),
    filled: [],
    shed: map(specification.shed ?? [], readIndex),
    loaded: [],
    made: 0,
  };
}

/** Inside the visible window of the hall. */
export const inWindow = ({ columns, rows }: Specification, slip: Slip) =>
  slip[0] >= 0 && slip[1] >= 0 && slip[0] < columns && slip[1] < rows;

/** Beyond the far edges (the hall goes on there, out of sight). */
export const beyond = (specification: Specification, slip: Slip) =>
  slip[0] >= 0 && slip[1] >= 0 && !inWindow(specification, slip);

/** Where Wahyu may stand: the window and the quay walkway just below it. */
export const walkable = ({ columns, rows }: Specification, slip: Slip) =>
  slip[0] >= -1 && slip[1] >= -1 && slip[0] < columns && slip[1] < rows;

export const onWalkway = (slip: Slip) => slip[0] === -1 || slip[1] === -1;

export const crateAt = ({ crates }: Board, slip: Slip) => {
  const isCrateAtSlip = ({ at }: Crate) => sameSlip(at, slip);
  return find(crates, isCrateAtSlip);
};
export const pillarAt = ({ pillars }: Specification, slip: Slip) => {
  const isPillarAtSlip = (candidateSlip: Slip) => sameSlip(candidateSlip, slip);
  return some(pillars ?? [], isPillarAtSlip);
};
export const machineAt = ({ machines }: Specification, slip: Slip) => {
  const isCrateAtSlip = ({ at }: MachineSpecification) => sameSlip(at, slip);
  return find(machines ?? [], isCrateAtSlip);
};

/** A tile nothing stands on (Wahyu, crates, pillars, machines). */
export const free = (specification: Specification, board: Board, slip: Slip) =>
  !crateAt(board, slip) &&
  !pillarAt(specification, slip) &&
  !machineAt(specification, slip) &&
  !sameSlip(board.wahyu, slip);

/** The last tile of a class's diagonal inside the window, where its aisle leaves for the far stalls. */
export function laneExit(specification: Specification, index: number): Slip | null {
  const { columns, rows } = specification;
  const top: Slip = index >= columns - rows ? [columns - 1, columns - 1 - index] : [rows - 1 + index, rows - 1];
  return inWindow(specification, top) ? top : null;
}

/** The far stall (index) waiting for a class, if any. */
export const farFor = ({ far }: Specification, { filled }: Board, index: number) => {
  const isOpenStallForClass = (slip: Slip, position: number) => balance(slip) === index && !includes(filled, position);
  return findIndex(far ?? [], isOpenStallForClass);
};

/** A pad holds an honest crate (its slip is the pad's, its class never shifted). */
export const padDone = ({ crates }: Board, pad: Slip) => {
  const isHonestCrateOnPad = ({ at, drift }: Crate) => sameSlip(at, pad) && drift === 0;
  return some(crates, isHonestCrateOnPad);
};

export function solved(specification: Specification, board: Board) {
  const { crates, filled } = board;
  const { goal, pads, far } = specification;
  if (goal === "quay") return crates.length === 0 && board.shed.length === 0;
  const isPadFilled = (slip: Slip) => padDone(board, slip);
  return (pads ?? []).every(isPadFilled) && filled.length === (far ?? []).length;
}

const writeCrateKey = ({ at, drift, base }: Crate) => `${at.join(",")}:${drift}:${base}`;

/** A canonical key of a board, for the solver and for spotting repeats. */
export const boardKey = (board: Board) =>
  `${board.wahyu.join(",")}|${sortBy(map(board.crates, writeCrateKey)).join(";")}|${board.filled.join(",")}|${board.shed.join(",")}|${board.loaded.length}`;
