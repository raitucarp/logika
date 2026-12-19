import { compact } from "lodash-es";
import { P, match } from "ts-pattern";
import type { CutOpWords } from "@/data/schema/cuts-lab";
import { fracText, type Frac } from "./cut-frac";
import { realText, type Real } from "./cut-real";
import { below } from "./cut-set";
import { negEdge, negLevel, samples, splitNeg, splitSum, splitTimes, sumLevel, timesLevel } from "./cut-ops";
import type { CutMark, CutRow } from "./CutLineSvg";
import { ft } from "./cut-check-lines";
import { fill } from "./inv-math";

export type OpKind = "sum" | "neg" | "times";

const mk = (row: number, at: Frac | null | undefined, tone: CutMark["tone"]): CutMark | null => (at ? { row, at, text: fracText(at), tone } : null);

/**
 * One operation on the bench: the result's level, the rows to draw (α, β, result; no β for −α), the sample member
 * `pick` of the result taken apart into the marks it is made of, and the sentences.
 */
export function opView(kind: OpKind, words: CutOpWords, a: Real, b: Real, pick: number) {
  const r = match(kind)
    .with("sum", () => sumLevel(a, b))
    .with("neg", () => negLevel(a))
    .with("times", () => timesLevel(a, b))
    .exhaustive();
  const list = samples(r);
  const t = list.length ? list[pick % list.length] : null;
  const parts = t
    ? match(kind)
        .with("sum", () => splitSum(t, a, b))
        .with("neg", () => splitNeg(t, a))
        .with("times", () => splitTimes(t, a, b))
        .exhaustive()
    : null;
  const isUnary = kind === "neg";
  const rows: CutRow[] = compact([
    { name: words.rows.a, set: below(a), tone: "slate" as const },
    isUnary ? null : { name: words.rows.b, set: below(b), tone: "slate" as const },
    { name: words.rows.r, set: below(r), tone: "water" as const },
  ]);
  const rr = rows.length - 1;
  const marks = compact(
    isUnary
      ? [mk(0, parts?.q, "coral"), mk(rr, t, "gold")]
      : [mk(0, parts?.p, "water"), mk(1, parts?.q, "water"), mk(rr, t, "gold")]
  );
  const slots = { a: realText(a), b: realText(b), r: realText(r) };
  const sample = match({ t, parts })
    .with({ t: P.nonNullable, parts: P.nonNullable }, ({ t, parts: { p, q } }) => fill(words.sampleLine, { t: ft(t), p: ft(p), q: ft(q) }))
    .with({ t: P.nonNullable }, ({ t }) => fill(words.zeroLine, { t: ft(t) }))
    .otherwise(() => null);
  const edge = isUnary ? negEdge(a) : null;
  return {
    r,
    rows,
    marks,
    count: list.length,
    result: fill(words.resultLine, slots),
    sample,
    edge: edge ? fill(words.edgeLine, { edge: ft(edge), a: slots.a }) : null,
  };
}
