import { compact } from "lodash-es";
import { match } from "ts-pattern";
import type { CutCheckConfig, CutClauseWords } from "@/data/schema/cuts-lab";
import { fracText, type Frac } from "./cut-frac";
import type { checkCut, Verdict } from "./cut-check";
import type { CutFocus } from "./use-cut-check";
import type { CutMark } from "./CutLineSvg";
import { fill } from "./inv-math";

export type CheckTone = "ok" | "fail";
type Result = ReturnType<typeof checkCut>;

/** A fraction as plain text, or a dash when there is none. */
export const ft = (f: Frac | null | undefined) => (f ? fracText(f) : "–");

const toneOf = (isOk: boolean): CheckTone => (isOk ? "ok" : "fail");

function line<W>({ vacuous, ok }: CutClauseWords, { isOk, isVacuous }: Verdict<W>, okText: string, failText: string) {
  const verdictText = isOk ? okText : failText;
  return { tone: toneOf(isOk), text: isVacuous ? (vacuous ?? ok) : verdictText };
}

/** The three tests as sentences with their witnesses filled in. */
export function clauseLines(c: CutCheckConfig, r: Result) {
  const { one, two, three } = r;
  const { ok, fail, failAll } = c.nonEmpty;
  const { member, outside, isEverything } = one.w;
  const improperText = isEverything ? failAll : fail;
  return {
    one: { tone: toneOf(one.isOk), text: one.isOk ? fill(ok, { member: ft(member), outside: ft(outside) }) : improperText },
    two: line(c.initial, two, c.initial.ok, fill(c.initial.fail, { p: ft(two.w.p), q: ft(two.w.q) })),
    three: line(c.noMax, three, fill(c.noMax.ok, { p: ft(three.w.p), bigger: ft(three.w.bigger) }), fill(c.noMax.fail, { max: ft(three.w.max) })),
  };
}

const mark = (at: Frac | null, tone: CutMark["tone"]): CutMark | null => (at ? { row: 0, at, text: fracText(at), tone } : null);

/** The witnesses of the focused test, drawn on the set's row, plus the probed fraction. */
export function checkMarks(r: Result, focus: CutFocus, probe: Frac | null): CutMark[] {
  const witnesses = match(focus)
    .with("one", () => [mark(r.one.w.member, "water"), mark(r.one.w.outside, "coral")])
    .with("two", () => [mark(r.two.w.p, "coral"), mark(r.two.w.q, "water")])
    .with("three", () => (r.three.isOk ? [mark(r.three.w.p, "water"), mark(r.three.w.bigger, "gold")] : [mark(r.three.w.max, "coral")]))
    .exhaustive();
  return compact([...witnesses, mark(probe, "slate")]);
}
