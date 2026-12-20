import { range } from "lodash-es";
import { boxInWindow, slip } from "@/components/formats/labs/integer-math";

/**
 * The running example of the rakit: the board shows slips ⟨masuk, keluar⟩ with both numbers 0 … 7; Juragan Haris's
 * slips of Monday ⟨0, 2⟩ and Tuesday ⟨4, 6⟩ (both in box [0, 2], balance −2) and of Wednesday ⟨7, 2⟩ (box [5, 0],
 * balance +5), which Wahyu carries in; Mbah Sumi's rack of boxes for balances −3 … 5; and the embedding n ↦ [n, 0]
 * along the row keluar = 0.
 */
export const BOARD_SIZE = 8;
export const RABU_SLIP = slip(7, 2);
export const HARIS_SLIPS = [slip(0, 2), slip(4, 6)];
export const RACK_BALANCES = range(-3, 6);
export const NATS = range(0, BOARD_SIZE);

/** The two class lines strung on the board: Wednesday's box (gold) and Monday's and Tuesday's box (teal). */
export const RABU_LINE = boxInWindow(RABU_SLIP, BOARD_SIZE);
export const HARIS_LINE = boxInWindow(HARIS_SLIPS[0], BOARD_SIZE);

/** A number as written on a plate, with a true minus sign and a plus before positives. */
export const plateNumber = (number: number) => {
  if (number === 0) return "0";
  return number < 0 ? `−${-number}` : `+${number}`;
};

/** Board geometry (world units, before the floor offset): peg (m, k) stands at x = BX0 + m·GAP, z = BZ0 − k·GAP. */
export const GAP = 0.32;
export const PEG_ORIGIN_X = -0.9;
export const PEG_ORIGIN_Z = 1.0;
export const pegX = (cratesIn: number) => PEG_ORIGIN_X + cratesIn * GAP;
export const pegZ = (cratesOut: number) => PEG_ORIGIN_Z - cratesOut * GAP;

/** The rack of boxes behind the board, and the crate stacks at the board's front right. */
export const RACK = { z: -2.15, x0: -2.0, gap: 0.34 };
export const rackX = (balance: number) => RACK.x0 + (balance - RACK_BALANCES[0]) * RACK.gap;
export const STACKS = { inX: 2.05, outX: 2.5, z: 0.9 };
/** Height of every painted number plate, tall enough that its numeral still reads on a phone. */
export const PLATE_HEIGHT = 0.4;
