import type { Dir, Slip } from "./types";

/**
 * The arithmetic of slips, exactly as the integers are built from pairs of
 * natural numbers: ⟨a, b⟩ ∼ ⟨c, d⟩ iff a + d = c + b; the class [a, b]
 * holds every slip like it; [a, b] + [c, d] = [a + c, b + d];
 * [a, b] × [c, d] = [ac + bd, ad + bc]; [a, b] ≤ [c, d] iff a + d ≤ b + c;
 * and a natural number n is written n_ℤ = [n, 0]. The game never subtracts
 * on screen; `balance` (a − b) is only an index for its own bookkeeping.
 */

/** The index of a slip's class (its diagonal): equal exactly for matching slips. */
export const balance = (s: Slip) => s[0] - s[1];

/** ⟨a, b⟩ ∼ ⟨c, d⟩ iff a + d = c + b. */
export const matches = (p: Slip, q: Slip) => p[0] + q[1] === q[0] + p[1];

export const sameSlip = (p: Slip, q: Slip) => p[0] === q[0] && p[1] === q[1];

export const addSlips = (p: Slip, q: Slip): Slip => [p[0] + q[0], p[1] + q[1]];

export const mulSlips = (p: Slip, q: Slip): Slip => [p[0] * q[0] + p[1] * q[1], p[0] * q[1] + p[1] * q[0]];

/** [a, b] ≤ [c, d] iff a + d ≤ b + c. */
export const atMost = (p: Slip, q: Slip) => p[0] + q[1] <= p[1] + q[0];

/** n ↦ n_ℤ = ⟨n, 0⟩. */
export const embed = (n: number): Slip => [n, 0];

export const step = (s: Slip, d: Dir): Slip => [s[0] + d[0], s[1] + d[1]];

/** A push along the diagonal adds (or takes) one crate on both sides: the class stays. */
export const keepsClass = (d: Dir) => d[0] === d[1];

/** How far a push moves the class index (0 along the diagonal). */
export const shiftOf = (d: Dir) => d[0] - d[1];

/** Both numbers are natural numbers (no slip can record a negative count). */
export const natural = (s: Slip) => s[0] >= 0 && s[1] >= 0;

/** The slip of a class with a given index in lowest terms: ⟨n, 0⟩ or ⟨0, n⟩ (the quay). */
export const lowest = (index: number): Slip => (index >= 0 ? [index, 0] : [0, -index]);

/** Lies on the quay edge of the hall (lowest terms). */
export const onQuay = (s: Slip) => s[0] === 0 || s[1] === 0;
