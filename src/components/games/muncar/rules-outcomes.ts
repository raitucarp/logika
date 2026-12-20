import { type Board, type Crate } from "./board";
import type { MachineSpecification, Slip } from "./types";

/**
 * Pure rules of the hall: what one step of Wahyu does. A push along the
 * diagonal keeps a crate's class; any other push shifts it (a correction,
 * "coretan"). No slip may hold a negative count, so a crate never goes
 * past the quay edge. Crates pushed out over the far edge travel along their
 * diagonal to the far stall of their class, if one waits there. With
 * `merge`, a crate pushed into another adds the slips; a crate pushed into a
 * machine is multiplied. Refused steps return `next: null`.
 */
export type Outcome =
  | { readonly kind: "walk" }
  | { readonly kind: "wall"; readonly hasSea: boolean }
  | { readonly kind: "bump" }
  | { readonly kind: "stuck"; readonly crate: Crate; readonly to: Slip }
  | { readonly kind: "sea"; readonly crate: Crate; readonly to: Slip }
  | { readonly kind: "push"; readonly crate: Crate; readonly moved: Crate; readonly isLoaded: boolean }
  | { readonly kind: "early"; readonly crate: Crate; readonly smaller: Crate }
  | { readonly kind: "far"; readonly crate: Crate; readonly stall: number }
  | { readonly kind: "farNone"; readonly crate: Crate; readonly to: Slip }
  | { readonly kind: "farInked"; readonly crate: Crate }
  | { readonly kind: "merge"; readonly crate: Crate; readonly other: Crate; readonly made: Crate }
  | { readonly kind: "mergeStuck"; readonly crate: Crate; readonly other: Crate; readonly to: Slip }
  | { readonly kind: "machine"; readonly crate: Crate; readonly machine: MachineSpecification; readonly made: Crate }
  | { readonly kind: "machineStuck"; readonly crate: Crate; readonly machine: MachineSpecification; readonly to: Slip };

export interface Result {
  readonly outcome: Outcome;
  readonly next: Board | null;
  /** The step changed a crate's class (one correction on the slip). */
  readonly hasInk: boolean;
}

export const refused = (outcome: Outcome): Result => ({ outcome, next: null, hasInk: false });

export const made = ({ made }: Board, at: Slip, base: number, drift: number, origin: Crate["origin"]): Crate => ({
  id: `n${made + 1}`,
  at,
  born: at,
  base,
  drift,
  origin,
});

/** Wahyu steps onto `into` (the crate's old tile) and the crates change. */
export const after = (board: Board, into: Slip, crates: Crate[], extra: Partial<Board> = {}): Board => ({
  ...board,
  ...extra,
  wahyu: into,
  crates,
});
