import { compact, find, includes, size } from "lodash-es";
import { match } from "ts-pattern";
import type { FldLawWords, FldSystemWords, OrderedFieldsLabConfig } from "@/data/schema/ordered-fields-lab";
import { fill } from "./inv-math";
import { writeFrac, writeTerm, type Frac } from "./fld-math";
import type { FldCheck, FldStatus } from "./fld-laws";
import type { FldStructure } from "./fld-systems";
import { compatibleOrders } from "./fld-verdict";

/** The laws the source proves for ℤ, stepped through in Lab 2. */
export const PROVED_IN_LAB: string[] = ["assocAdd", "invAdd", "distrib"];

/** Slots of one case: a, b, c, l, r as written, and ta, tb, tc as terms (negatives and fractions bracketed). */
export const caseSlots = (w: { readonly a: Frac; readonly b: Frac; readonly c: Frac; readonly l: Frac; readonly r: Frac }) => ({
  a: writeFrac(w.a),
  b: writeFrac(w.b),
  c: writeFrac(w.c),
  l: writeFrac(w.l),
  r: writeFrac(w.r),
  ta: writeTerm(w.a),
  tb: writeTerm(w.b),
  tc: writeTerm(w.c),
});

/** Green, amber or red: how a check's verdict is coloured. */
export type FldTone = "ok" | "wait" | "bad";
export const toneOf = (status: FldStatus, isProven = false): FldTone =>
  match(status)
    .with("fail", "none", () => "bad" as const)
    .with("proved", () => "ok" as const)
    .otherwise(() => (isProven ? ("ok" as const) : ("wait" as const)));

export interface FldDescription {
  readonly headline: string;
  readonly tone: FldTone;
  readonly lines: string[];
  /** The idea of a proof for every member, when the window found no failure. */
  readonly proof: string | null;
  /** Lab 2 steps through this law's proof for ℤ. */
  readonly isLinked: boolean;
}

/** Everything the board (and the beach) says about one check: headline, explanation lines, proof idea. */
export function describeCheck(
  config: OrderedFieldsLabConfig,
  law: FldLawWords,
  sys: FldSystemWords,
  s: FldStructure,
  check: FldCheck
): FldDescription {
  const b = config.board;
  const reason = find(sys.reasons, { law: law.id })?.text ?? "";
  const count = fill(b.countLine, { n: check.checked });
  const element = check.element ? fill(b.identityLine, { e: writeFrac(check.element) }) : null;
  const orders = includes(["ordAdd", "ordMul"], law.id) ? compatibleOrders(s) : null;
  const searched = () =>
    match(check.status)
      .with("fail", () => compact([count, b.failIntro, check.witness ? fill(law.failLine, caseSlots(check.witness)) : null, orders ? fill(b.ordersLine, orders) : null]))
      .with("none", () =>
        check.element === null && size(check.partners) === 0
          ? [fill(b.missingLine, { n: check.checked }), reason]
          : compact([element, check.witness ? fill(b.noPartnerLine, { a: writeFrac(check.witness.a) }) : null, reason])
      )
      .with("proved", () => compact([element, count, fill(b.provedLine, { m: size(s.window) })]))
      .otherwise(() => compact([element, count, b.windowLine]));
  // Completeness speaks of subsets, so no window of members can test it: the argument settles it.
  const lines = law.id === "complete" ? compact([b.argueLine, reason]) : searched();
  return {
    headline: b.verdicts[check.status],
    tone: toneOf(check.status),
    lines,
    proof: check.status === "window" ? law.proofIdea : null,
    isLinked: check.status === "window" && s.id === "int" && includes(PROVED_IN_LAB, law.id),
  };
}
