import type { FieldLawId } from "@/data/schema/ordered-fields-lab";
import { type Fraction } from "./field-math";

/**
 * How a check ends. fail: a counterexample was found (one is enough); none: some member has no partner, or the
 * needed 0 or 1 is not in the system, anywhere; proved: every case of a finite system was checked; window: no
 * failure among the cases of the window, so a pass still needs a proof for every member.
 */
export type FieldStatus = "fail" | "none" | "proved" | "window";

/** One case of a law: the members a, b, c and the two sides l, r that should agree. */
export interface FieldCase {
  readonly firstFraction: Fraction;
  readonly secondFraction: Fraction;
  readonly thirdFraction: Fraction;
  readonly leftSide: Fraction;
  readonly rightSide: Fraction;
}

export interface FieldCheck {
  readonly law: FieldLawId;
  readonly status: FieldStatus;
  readonly checked: number;
  /** fail: the counterexample; none: `a` is the member left without a partner. */
  readonly witness: FieldCase | null;
  /** Each member of the window with its partner (the two inverse laws); null: none anywhere. */
  readonly partners: { member: Fraction; partner: Fraction | null }[];
  /** The 0 or 1 an identity law uses; null when the system has none. */
  readonly element: Fraction | null;
}
