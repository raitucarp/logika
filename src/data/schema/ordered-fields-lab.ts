/** Wording + data for the bespoke labs of the "gelanggang-dan-medan" topic (quest "Uji Laik Sandeq Mandar"). */

import type { FieldProofConfiguration } from "./ordered-fields-lab-proof";
import type { FieldBeachConfiguration } from "./ordered-fields-lab-beach";

export type {
  FieldProofConfiguration,
  FieldProofId,
  FieldProofLine,
  FieldProofWords,
  FieldSquareRootStart,
  FieldSquareRootWords,
} from "./ordered-fields-lab-proof";
export type { FieldBeachConfiguration, FieldConclusions, FieldStageVerdicts } from "./ordered-fields-lab-beach";

/**
 * The thirteen lines of Indah's checklist: eight of a commutative ring, the total order and its two laws (an
 * ordered ring), the multiplicative inverse (an ordered field), and the Completeness Property.
 */
export type FieldLawId =
  | "assocAdd"
  | "assocMul"
  | "commAdd"
  | "commMul"
  | "idAdd"
  | "idMul"
  | "invAdd"
  | "distrib"
  | "total"
  | "ordAdd"
  | "ordMul"
  | "invMul"
  | "complete";

/** The number systems brought to the inspection (the two clocks are extras, beyond the source). */
export type FieldSystemId = "nat" | "int" | "rat" | "even" | "mod5" | "mod6";

/** One check on Indah's list. */
export interface FieldLawWords {
  id: FieldLawId;
  /** Short tag painted on the flag (plain text, a few characters). */
  code: string;
  name: string;
  /** The law in letters (may hold inline `$…$`). */
  formula: string;
  /** A counterexample of a law for all members; slots `{{a}}`, `{{b}}`, `{{c}}`, `{{l}}`, `{{r}}` (KaTeX values). */
  failLine: string;
  /** Why the law holds for every member, not only in a window (may hold inline `$…$`). */
  proofIdea: string;
}

/** Why a member has no partner anywhere in a system (for the existence laws), as exact as a proof. */
export interface FieldReason {
  law: FieldLawId;
  text: string;
}

export interface FieldSystemWords {
  id: FieldSystemId;
  /** Button label (may hold inline `$…$`). */
  label: string;
  /** The system's name inside sentences (may hold inline `$…$`). */
  name: string;
  /** Marked as an extra beyond the source. */
  extra: boolean;
  note: string;
  reasons: FieldReason[];
}

/** The verdict headlines of one check. */
export interface FieldVerdictWords {
  fail: string;
  none: string;
  proved: string;
  window: string;
}

/** Lab 1 · Indah's inspection board: one system, one law, a window of members searched for a counterexample. */
export interface FieldBoardConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  systemsLabel: string;
  extraTag: string;
  lawsLabel: string;
  ringLabel: string;
  orderLabel: string;
  fieldLabel: string;
  completeLabel: string;
  windowLabel: string;
  /** Slot `{{n}}`: how many cases were checked. */
  countLine: string;
  verdicts: FieldVerdictWords;
  failIntro: string;
  windowLine: string;
  /** Slot `{{m}}`: how many members the whole system has. */
  provedLine: string;
  /** Slot `{{e}}`: the 0 or 1 the identity law uses. */
  identityLine: string;
  /** Slot `{{n}}`: how many candidates in the window were tried and failed. */
  missingLine: string;
  partnersLabel: string;
  /** Slots `{{a}}`, `{{b}}`: a member and its partner. */
  partnerChip: string;
  /** Slot `{{a}}`: a member with no partner anywhere. */
  partnerNone: string;
  /** Slot `{{a}}`: a member with no partner; followed by the system's reason. */
  noPartnerLine: string;
  proofLabel: string;
  /** Shown for the three laws proved for ℤ in Lab 2. */
  proofLink: string;
  /** Slots `{{ok}}`, `{{total}}`: how many of all total orders of a clock pass the law for +. */
  ordersLine: string;
  /** Completeness speaks of subsets, not members: why it is settled by an argument, not a search. */
  argueLine: string;
}

export interface OrderedFieldsLabConfiguration {
  laws: FieldLawWords[];
  systems: FieldSystemWords[];
  board: FieldBoardConfiguration;
  proof: FieldProofConfiguration;
  beach: FieldBeachConfiguration;
}
