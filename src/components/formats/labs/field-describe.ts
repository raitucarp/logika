import { compact, find, includes, size } from "lodash-es";
import { match } from "ts-pattern";
import type { FieldLawWords, FieldSystemWords, OrderedFieldsLabConfiguration } from "@/data/schema/ordered-fields-lab";
import { fill } from "./inverse-math-text";
import { writeFraction, writeTerm, type Fraction } from "./field-math";
import type { FieldCheck, FieldStatus } from "./field-law-types";
import type { FieldStructure } from "./field-systems";
import { compatibleOrders } from "./field-verdict";

/** The laws the source proves for ℤ, stepped through in Lab 2. */
export const PROVED_IN_LAB: string[] = ["assocAdd", "invAdd", "distrib"];

interface LawCase {
  readonly firstFraction: Fraction;
  readonly secondFraction: Fraction;
  readonly thirdFraction: Fraction;
  readonly leftSide: Fraction;
  readonly rightSide: Fraction;
}

/** Slots of one case: a, b, c, l, r as written, and ta, tb, tc as terms (negatives and fractions bracketed). */
export const caseSlots = (lawCase: LawCase) => ({
  a: writeFraction(lawCase.firstFraction),
  b: writeFraction(lawCase.secondFraction),
  c: writeFraction(lawCase.thirdFraction),
  l: writeFraction(lawCase.leftSide),
  r: writeFraction(lawCase.rightSide),
  ta: writeTerm(lawCase.firstFraction),
  tb: writeTerm(lawCase.secondFraction),
  tc: writeTerm(lawCase.thirdFraction),
});

/** Green, amber or red: how a check's verdict is coloured. */
export type FieldTone = "ok" | "wait" | "bad";

const whenFailOrNone = () => "bad" as const;
const whenProvedTone = () => "ok" as const;
export const toneOf = (status: FieldStatus, isProven = false): FieldTone => {
  const otherwiseToneByProof = () => (isProven ? ("ok" as const) : ("wait" as const));
  return match(status)
    .with("fail", "none", whenFailOrNone)
    .with("proved", whenProvedTone)
    .otherwise(otherwiseToneByProof);
};

export interface FieldDescription {
  readonly headline: string;
  readonly tone: FieldTone;
  readonly lines: string[];
  /** The idea of a proof for every member, when the window found no failure. */
  readonly proof: string | null;
  /** Lab 2 steps through this law's proof for ℤ. */
  readonly isLinked: boolean;
}

/** Everything the board (and the beach) says about one check: headline, explanation lines, proof idea. */
export function describeCheck(
  configuration: OrderedFieldsLabConfiguration,
  law: FieldLawWords,
  system: FieldSystemWords,
  structure: FieldStructure,
  check: FieldCheck
): FieldDescription {
  const board = configuration.board;
  const reason = find(system.reasons, { law: law.id })?.text ?? "";
  const count = fill(board.countLine, { n: check.checked });
  const element = check.element ? fill(board.identityLine, { e: writeFraction(check.element) }) : null;
  const orders = includes(["ordAdd", "ordMul"], law.id) ? compatibleOrders(structure) : null;
  const searched = () => {
    const whenFail = () =>
      compact([
        count,
        board.failIntro,
        check.witness ? fill(law.failLine, caseSlots(check.witness)) : null,
        orders ? fill(board.ordersLine, orders) : null,
      ]);
    const whenNone = () =>
      check.element === null && size(check.partners) === 0
        ? [fill(board.missingLine, { n: check.checked }), reason]
        : compact([
            element,
            check.witness ? fill(board.noPartnerLine, { a: writeFraction(check.witness.firstFraction) }) : null,
            reason,
          ]);
    const whenProvedLaw = () => compact([element, count, fill(board.provedLine, { m: size(structure.window) })]);
    const otherwiseWindowOnly = () => compact([element, count, board.windowLine]);
    return match(check.status)
      .with("fail", whenFail)
      .with("none", whenNone)
      .with("proved", whenProvedLaw)
      .otherwise(otherwiseWindowOnly);
  };
  // Completeness speaks of subsets, so no window of members can test it: the argument settles it.
  const lines = law.id === "complete" ? compact([board.argueLine, reason]) : searched();
  return {
    headline: board.verdicts[check.status],
    tone: toneOf(check.status),
    lines,
    proof: check.status === "window" ? law.proofIdea : null,
    isLinked: check.status === "window" && structure.id === "int" && includes(PROVED_IN_LAB, law.id),
  };
}
