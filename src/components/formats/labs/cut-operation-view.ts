import { compact, constant } from "lodash-es";
import { P, match } from "ts-pattern";
import type { CutOperationWords } from "@/data/schema/cuts-lab";
import { fractionText, type Fraction } from "./cut-fraction";
import { realText, type Real } from "./cut-real";
import { below } from "./cut-set";
import {
  negativeEdge,
  negativeLevel,
  samples,
  splitNegative,
  splitSum,
  splitTimes,
  sumLevel,
  timesLevel,
} from "./cut-operations";
import type { CutMark, CutRow } from "./CutLineSvg";
import { fractionOrDash } from "./cut-check-lines";
import { fill } from "./inverse-math-text";

interface SampleParts {
  firstPart: Fraction;
  secondPart: Fraction;
}

interface SplitSample {
  sampleFraction: Fraction;
  parts: SampleParts;
}

type UnsplitSample = Pick<SplitSample, "sampleFraction">;

export type OperationKind = "sum" | "neg" | "times";

const makeMark = (row: number, at: Fraction | null | undefined, tone: CutMark["tone"]): CutMark | null =>
  at ? { row, at, text: fractionText(at), tone } : null;

/** Takes a member of the result apart into the two members it is made of. */
const splitSample = (
  kind: OperationKind,
  sampleFraction: Fraction,
  firstReal: Real,
  secondReal: Real
): SampleParts | null => {
  const whenSumSplit = () => splitSum(sampleFraction, firstReal, secondReal);
  const whenNegativeSplit = () => splitNegative(sampleFraction, firstReal);
  const whenTimesSplit = () => splitTimes(sampleFraction, firstReal, secondReal);
  return match(kind)
    .with("sum", whenSumSplit)
    .with("neg", whenNegativeSplit)
    .with("times", whenTimesSplit)
    .exhaustive();
};

/**
 * One operation on the bench: the result's level, the rows to draw (α, β, result; no β for −α), the sample member
 * `pick` of the result taken apart into the marks it is made of, and the sentences.
 */
export function operationView(
  kind: OperationKind,
  words: CutOperationWords,
  firstReal: Real,
  secondReal: Real,
  pick: number
) {
  const whenSumLevel = () => sumLevel(firstReal, secondReal);
  const whenNegativeLevel = () => negativeLevel(firstReal);
  const whenTimesLevel = () => timesLevel(firstReal, secondReal);
  const real = match(kind)
    .with("sum", whenSumLevel)
    .with("neg", whenNegativeLevel)
    .with("times", whenTimesLevel)
    .exhaustive();
  const list = samples(real);
  const sampleFraction = list.length ? list[pick % list.length] : null;
  const parts = sampleFraction ? splitSample(kind, sampleFraction, firstReal, secondReal) : null;
  const isUnary = kind === "neg";
  const rows: CutRow[] = compact([
    { name: words.rows.first, set: below(firstReal), tone: "slate" as const },
    isUnary ? null : { name: words.rows.second, set: below(secondReal), tone: "slate" as const },
    { name: words.rows.result, set: below(real), tone: "water" as const },
  ]);
  const resultRow = rows.length - 1;
  const marks = compact(
    isUnary
      ? [makeMark(0, parts?.secondPart, "coral"), makeMark(resultRow, sampleFraction, "gold")]
      : [
          makeMark(0, parts?.firstPart, "water"),
          makeMark(1, parts?.secondPart, "water"),
          makeMark(resultRow, sampleFraction, "gold"),
        ]
  );
  const slots = { a: realText(firstReal), b: realText(secondReal), r: realText(real) };
  const whenSampleSplit = ({ sampleFraction: wholeFraction, parts: { firstPart, secondPart } }: SplitSample) =>
    fill(words.sampleLine, {
      t: fractionOrDash(wholeFraction),
      p: fractionOrDash(firstPart),
      q: fractionOrDash(secondPart),
    });
  const whenSampleUnsplit = ({ sampleFraction: wholeFraction }: UnsplitSample) =>
    fill(words.zeroLine, { t: fractionOrDash(wholeFraction) });
  const sample = match({ sampleFraction, parts })
    .with({ sampleFraction: P.nonNullable, parts: P.nonNullable }, whenSampleSplit)
    .with({ sampleFraction: P.nonNullable }, whenSampleUnsplit)
    .otherwise(constant(null));
  const edge = isUnary ? negativeEdge(firstReal) : null;
  return {
    r: real,
    rows,
    marks,
    count: list.length,
    result: fill(words.resultLine, slots),
    sample,
    edge: edge ? fill(words.edgeLine, { edge: fractionOrDash(edge), a: slots.a }) : null,
  };
}
