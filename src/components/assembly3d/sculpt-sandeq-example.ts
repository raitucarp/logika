import { map } from "lodash-es";
import { addSlips, mulSlips, type FldSlip } from "@/components/formats/labs/fld-proof";
import { big, ladder, writeBig, type BigFrac } from "@/components/formats/labs/fld-sqrt";

/**
 * The running example of "gelanggang-dan-medan", shared by the rakit diorama, its diagram, the animation and the
 * proof lab's first representatives: Juragan Haris's three notes i = [0, 2], j = [4, 6], k = [7, 2] (the integers
 * −2, −2 and 5); i + (j + k) = (i + j) + k = [11, 10]; j + [6, 4] = [10, 10] = 0;
 * i × (j + k) = [16, 22] = [12, 8] + [4, 14] = i × j + i × k;
 * and the √2 ladder from p = 1: 1, 4/3, 7/5, 24/17, 41/29, 140/99.
 */
export const SLIP_I: FldSlip = { a: 0, b: 2 };
export const SLIP_J: FldSlip = { a: 4, b: 6 };
export const SLIP_K: FldSlip = { a: 7, b: 2 };
export const SLIPS: FldSlip[] = [SLIP_I, SLIP_J, SLIP_K];

/** i + (j + k), j + [b, a] (the note with its columns swapped), i × (j + k): the three proved laws on the example. */
export const ASSOC_SUM = addSlips(SLIP_I, addSlips(SLIP_J, SLIP_K));
export const INVERSE_OF_J: FldSlip = { a: SLIP_J.b, b: SLIP_J.a };
export const INVERSE_SUM = addSlips(SLIP_J, INVERSE_OF_J);
export const DIST_LEFT = mulSlips(SLIP_I, addSlips(SLIP_J, SLIP_K));
export const DIST_RIGHT = addSlips(mulSlips(SLIP_I, SLIP_J), mulSlips(SLIP_I, SLIP_K));

/** The ladder towards √2, six rungs from p = 1. */
export const LADDER_START = big(BigInt(1));
export const SQRT_LADDER: BigFrac[] = ladder(LADDER_START, 6);
export const SQRT_LADDER_TEXT: string[] = map(SQRT_LADDER, writeBig);

/** A natural number, and a slip as it is painted on boards and tags: [a, b]. */
export const writeSlip = (s: FldSlip) => `[${s.a}, ${s.b}]`;
/** The integer a slip stands for, with a true minus sign. */
export const slipValue = (s: FldSlip) => (s.a - s.b < 0 ? `−${s.b - s.a}` : String(s.a - s.b));
