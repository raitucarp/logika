import { map } from "lodash-es";
import { addSlips, multiplySlips, type FieldSlip } from "@/components/formats/labs/field-proof";
import { big, ladder, writeBig, type BigFraction } from "@/components/formats/labs/field-square-root";

/**
 * The running example of "gelanggang-dan-medan", shared by the rakit diorama, its diagram, the animation and the
 * proof lab's first representatives: Juragan Haris's three notes i = [0, 2], j = [4, 6], k = [7, 2] (the integers
 * −2, −2 and 5); i + (j + k) = (i + j) + k = [11, 10]; j + [6, 4] = [10, 10] = 0;
 * i × (j + k) = [16, 22] = [12, 8] + [4, 14] = i × j + i × k;
 * and the √2 ladder from p = 1: 1, 4/3, 7/5, 24/17, 41/29, 140/99.
 */
export const FIRST_SLIP: FieldSlip = { minuend: 0, subtrahend: 2 };
export const SECOND_SLIP: FieldSlip = { minuend: 4, subtrahend: 6 };
export const THIRD_SLIP: FieldSlip = { minuend: 7, subtrahend: 2 };
export const SLIPS: FieldSlip[] = [FIRST_SLIP, SECOND_SLIP, THIRD_SLIP];

/** i + (j + k), j + [b, a] (the note with its columns swapped), i × (j + k): the three proved laws on the example. */
export const ASSOCIATIVE_SUM = addSlips(FIRST_SLIP, addSlips(SECOND_SLIP, THIRD_SLIP));
export const SECOND_SLIP_INVERSE: FieldSlip = { minuend: SECOND_SLIP.subtrahend, subtrahend: SECOND_SLIP.minuend };
export const INVERSE_SUM = addSlips(SECOND_SLIP, SECOND_SLIP_INVERSE);
export const DISTANCE_LEFT = multiplySlips(FIRST_SLIP, addSlips(SECOND_SLIP, THIRD_SLIP));
export const DISTANCE_RIGHT = addSlips(multiplySlips(FIRST_SLIP, SECOND_SLIP), multiplySlips(FIRST_SLIP, THIRD_SLIP));

/** The ladder towards √2, six rungs from p = 1. */
export const LADDER_START = big(BigInt(1));
export const SQUARE_ROOT_LADDER: BigFraction[] = ladder(LADDER_START, 6);
export const SQUARE_ROOT_LADDER_TEXT: string[] = map(SQUARE_ROOT_LADDER, writeBig);

/** A natural number, and a slip as it is painted on boards and tags: [a, b]. */
export const writeSlip = ({ minuend, subtrahend }: FieldSlip) => `[${minuend}, ${subtrahend}]`;
/** The integer a slip stands for, with a true minus sign. */
export const slipValue = ({ minuend, subtrahend }: FieldSlip) => (minuend - subtrahend < 0 ? `−${subtrahend - minuend}` : String(minuend - subtrahend));
