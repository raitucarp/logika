/**
 * Data shapes for "Nota Lelang Muncar". Every word the player reads comes
 * from `src/data/games/bilangan-bulat.json`; code only references keys.
 */

export type { Labels } from "./labels";

/** A slip ⟨masuk, keluar⟩: crates in and crates out, natural numbers only. */
export type Slip = readonly [number, number];

/** One step of Wahyu on the floor: a change of masuk and of keluar, each −1, 0 or 1. */
export type Direction = readonly [number, number];

/** A crate in the hall at the start: its slip is where it stands. */
export interface CrateSpecification {
  readonly id: string;
  readonly at: Slip;
}

/** A device on the floor: a crate pushed into it is multiplied by `by` and lands at the product. */
export interface MachineSpecification {
  readonly at: Slip;
  readonly by: Slip;
}

/**
 * "pads": every stall pad (and every far stall) must hold an honest crate of
 * its class. "quay": every crate is carried down its own diagonal to the
 * quay and loaded, smallest first.
 */
export type Goal = "pads" | "quay";

export interface Specification {
  /** The visible window of the hall: masuk 0…cols−1, keluar 0…rows−1 (the hall goes on beyond). */
  readonly columns: number;
  readonly rows: number;
  /** Where Wahyu starts (−1 means the quay walkway, outside the slips). */
  readonly wahyu: Slip;
  readonly crates: CrateSpecification[];
  /** Stall pads on the floor. */
  readonly pads?: Slip[];
  /** Stalls far beyond the window, each at the end of its own diagonal aisle. */
  readonly far?: Slip[];
  /** Hall pillars: nobody stands or pushes there. */
  readonly pillars?: Slip[];
  readonly machines?: MachineSpecification[];
  /** Crates of the natural-number shed: bare numbers waiting to be written as slips. */
  readonly shed?: number[];
  /** Pushing a crate into another adds the two slips. */
  readonly merge?: boolean;
  readonly goal: Goal;
  /** Moves for the efficiency star (the solver's fewest at the fewest corrections, plus slack). */
  readonly targetMoves: number;
  /** The auction bell: more moves than this and the level is lost. */
  readonly limit: number;
  /** Mbah Sumi's patience: each mistake costs one. */
  readonly trust: number;
  /** Checks Mbah Sumi does for free (derived checks never count). */
  readonly checks: number;
  /** Corrections (balance-changing pushes) the level truly needs. */
  readonly ink: number;
  /** Words said when the level opens. */
  readonly say?: string;
}
