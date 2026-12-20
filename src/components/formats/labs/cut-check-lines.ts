import { compact } from "lodash-es";
import { match } from "ts-pattern";
import type { CutCheckConfiguration, CutClauseWords } from "@/data/schema/cuts-lab";
import { fractionText, type Fraction } from "./cut-fraction";
import type { checkCut, Verdict } from "./cut-check";
import type { CutFocus } from "./use-cut-check";
import type { CutMark } from "./CutLineSvg";
import { fill } from "./inverse-math-text";

export type CheckTone = "ok" | "fail";
type Result = ReturnType<typeof checkCut>;

/** A fraction as plain text, or a dash when there is none. */
export const fractionOrDash = (fraction: Fraction | null | undefined) => (fraction ? fractionText(fraction) : "–");

const toneOf = (isOk: boolean): CheckTone => (isOk ? "ok" : "fail");

function line<Witness>(
  { vacuous, ok }: CutClauseWords,
  { isOk, isVacuous }: Verdict<Witness>,
  okText: string,
  failText: string
) {
  const verdictText = isOk ? okText : failText;
  return { tone: toneOf(isOk), text: isVacuous ? (vacuous ?? ok) : verdictText };
}

/** The three tests as sentences with their witnesses filled in. */
export function clauseLines(configuration: CutCheckConfiguration, result: Result) {
  const { one, two, three } = result;
  const { ok, fail, failAll } = configuration.nonEmpty;
  const { member, outside, isEverything } = one.witness;
  const improperText = isEverything ? failAll : fail;
  return {
    one: {
      tone: toneOf(one.isOk),
      text: one.isOk ? fill(ok, { member: fractionOrDash(member), outside: fractionOrDash(outside) }) : improperText,
    },
    two: line(
      configuration.initial,
      two,
      configuration.initial.ok,
      fill(configuration.initial.fail, {
        p: fractionOrDash(two.witness.dryMark),
        q: fractionOrDash(two.witness.submergedMark),
      })
    ),
    three: line(
      configuration.noMax,
      three,
      fill(configuration.noMax.ok, {
        p: fractionOrDash(three.witness.member),
        bigger: fractionOrDash(three.witness.bigger),
      }),
      fill(configuration.noMax.fail, { max: fractionOrDash(three.witness.max) })
    ),
  };
}

const mark = (at: Fraction | null, tone: CutMark["tone"]): CutMark | null =>
  at ? { row: 0, at, text: fractionText(at), tone } : null;

/** The witnesses of the focused test, drawn on the set's row, plus the probed fraction. */
export function checkMarks(result: Result, focus: CutFocus, probe: Fraction | null): CutMark[] {
  const whenOne = () => [mark(result.one.witness.member, "water"), mark(result.one.witness.outside, "coral")];
  const whenTwo = () => [mark(result.two.witness.dryMark, "coral"), mark(result.two.witness.submergedMark, "water")];
  const whenThree = () =>
    result.three.isOk
      ? [mark(result.three.witness.member, "water"), mark(result.three.witness.bigger, "gold")]
      : [mark(result.three.witness.max, "coral")];
  const witnesses = match(focus).with("one", whenOne).with("two", whenTwo).with("three", whenThree).exhaustive();
  return compact([...witnesses, mark(probe, "slate")]);
}
