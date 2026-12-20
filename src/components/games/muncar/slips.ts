import type { Direction, Slip } from "./types";

/**
 * The arithmetic of slips, exactly as the integers are built from pairs of
 * natural numbers: ⟨a, b⟩ ∼ ⟨c, d⟩ iff a + d = c + b; the class [a, b]
 * holds every slip like it; [a, b] + [c, d] = [a + c, b + d];
 * [a, b] × [c, d] = [ac + bd, ad + bc]; [a, b] ≤ [c, d] iff a + d ≤ b + c;
 * and a natural number n is written n_ℤ = [n, 0]. The game never subtracts
 * on screen; `balance` (a − b) is only an index for its own bookkeeping.
 */

/** The index of a slip's class (its diagonal): equal exactly for matching slips. */
export const balance = (slip: Slip) => slip[0] - slip[1];

/** ⟨a, b⟩ ∼ ⟨c, d⟩ iff a + d = c + b. */
export const matches = (slip: Slip, otherSlip: Slip) => slip[0] + otherSlip[1] === otherSlip[0] + slip[1];

export const sameSlip = (slip: Slip, otherSlip: Slip) => slip[0] === otherSlip[0] && slip[1] === otherSlip[1];

export const addSlips = (slip: Slip, otherSlip: Slip): Slip => [slip[0] + otherSlip[0], slip[1] + otherSlip[1]];

export const multiplySlips = (slip: Slip, otherSlip: Slip): Slip => [
  slip[0] * otherSlip[0] + slip[1] * otherSlip[1],
  slip[0] * otherSlip[1] + slip[1] * otherSlip[0],
];

/** [a, b] ≤ [c, d] iff a + d ≤ b + c. */
export const atMost = (slip: Slip, otherSlip: Slip) => slip[0] + otherSlip[1] <= slip[1] + otherSlip[0];

/** n ↦ n_ℤ = ⟨n, 0⟩. */
export const embed = (naturalNumber: number): Slip => [naturalNumber, 0];

export const step = (slip: Slip, direction: Direction): Slip => [slip[0] + direction[0], slip[1] + direction[1]];

/** A push along the diagonal adds (or takes) one crate on both sides: the class stays. */
export const keepsClass = (direction: Direction) => direction[0] === direction[1];

/** How far a push moves the class index (0 along the diagonal). */
export const shiftOf = (direction: Direction) => direction[0] - direction[1];

/** Both numbers are natural numbers (no slip can record a negative count). */
export const natural = (slip: Slip) => slip[0] >= 0 && slip[1] >= 0;

/** The slip of a class with a given index in lowest terms: ⟨n, 0⟩ or ⟨0, n⟩ (the quay). */
export const lowest = (index: number): Slip => (index >= 0 ? [index, 0] : [0, -index]);

/** Lies on the quay edge of the hall (lowest terms). */
export const onQuay = (slip: Slip) => slip[0] === 0 || slip[1] === 0;
