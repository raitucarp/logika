import { findIndex } from "lodash-es";
import { match } from "ts-pattern";
import { gridOf } from "./focus";
import type { Flow } from "./flow";
import { clauseOf, witness } from "./marks";
import { parseQ, showQ } from "./q";
import { unionOf } from "./rules";
import type { SessionState } from "./state";
import { below, cmpSurd, parseSurd, showSurd } from "./surd";
import { fill, nameOf, say } from "./text";
import type { Clause, CompareStep, JudgeStep, Labels, RopeStep, Spec, SumStep } from "./types";

/**
 * The plaques that judge rather than move water. A proposal is a cut, or
 * breaks one clause (empty, whole post, a dry mark under a wet one, a
 * highest wet mark). A compare names the higher basin (more wet marks) or
 * "same height" (the same set). A canal mark at or above the canal's water
 * line cannot be split. The flood rope belongs at the union of the season's
 * wet marks: not lower than any day (an upper bound), not higher than
 * needed (the least one), and nowhere when the water rose without end.
 */
export function createVerdicts(spec: Spec, labels: Labels, state: SessionState, flow: Flow) {
  const { judgeRight, judgeWrong, verdict, cmpWitness, cmpWrongSame, cmpWrong, sumClaimWrong, ropeTied, ropeFirst, ropeEndless, dayN, dayLater, ropeLow, ropeHigh, ropeClaimWrong } = labels;
  const { toast, mistake, finish, sync, idle } = flow;
  const grid = gridOf(spec);
  const lit = (rational: ReturnType<typeof witness>, tone: "good" | "bad") => (rational ? { marks: [rational], tone } : null);

  const judge = ({ show, why, basin }: JudgeStep, pick: Clause) => {
    if (pick === clauseOf(show)) return void finish(fill(judgeRight, { why }), null, basin);
    mistake(fill(judgeWrong, { pick: verdict[pick], why }), null, basin);
  };

  const compare = (compareStep: CompareStep, pick: "left" | "right" | "same") => {
    const { left, right, done } = compareStep;
    const c = cmpSurd(state.levels[left], state.levels[right]);
    const want = match(c)
      .when(() => c > 0, () => "left")
      .when(() => c < 0, () => "right")
      .otherwise(() => "same");
    const [hi, lo] = c > 0 ? [left, right] : [right, left];
    const mark = witness(state.levels[lo], state.levels[hi], grid);
    const vars = { hi: nameOf(spec, hi), lo: nameOf(spec, lo), mark: mark ? showQ(mark) : "" };
    if (state.phase === "witness") return toast(fill(cmpWitness, vars), "info");
    if (pick !== want) return mistake(fill(want === "same" ? cmpWrongSame : cmpWrong, vars), lit(mark, "bad"), hi);
    if (want === "same") return void finish(done, null, left);
    state.phase = "witness";
    toast(fill(cmpWitness, vars), "info");
    sync();
  };

  const sumClaim = (sumStep: SumStep) => {
    const { c, done } = sumStep;
    const ask = parseQ(sumStep.ask);
    const vars = { ask: say(sumStep.ask), c: nameOf(spec, c), v: showSurd(state.levels[c]) };
    if (below(ask, state.levels[c])) return mistake(fill(sumClaimWrong, vars), { marks: [ask], tone: "bad" }, c);
    void finish(fill(done, vars), null, c);
  };

  /** Ties the rope at a day's mud line, or (the rule plaque) at the limit of an endless approach. */
  const day = ({ limit, days }: RopeStep, i: number | "rule") => {
    const v = i === "rule" ? limit : days[i];
    if (v === undefined) return;
    state.rope = parseSurd(v);
    toast(fill(ropeTied, { v: say(v) }), "info");
    sync();
  };

  const tie = (ropeStep: RopeStep) => {
    const { basin, days, done } = ropeStep;
    const { rope } = state;
    if (!rope) return toast(ropeFirst, "info");
    const union = unionOf(ropeStep);
    if (union === "all") return mistake(ropeEndless, null, basin);
    const c = cmpSurd(rope, union);
    if (c === 0) return void finish(fill(done, { v: showSurd(union) }), null, basin);
    const mark = c < 0 ? witness(rope, union, grid) : witness(union, rope, grid);
    const wetDay = mark ? findIndex(days, (day) => below(mark, parseSurd(day))) : -1;
    const when = wetDay >= 0 ? fill(dayN, { n: wetDay + 1 }) : dayLater;
    const vars = { mark: mark ? showQ(mark) : "", when, v: showSurd(rope) };
    mistake(fill(c < 0 ? ropeLow : ropeHigh, vars), lit(mark, "bad"), basin);
  };

  const ropeClaim = (ropeStep: RopeStep) => {
    const { basin, done } = ropeStep;
    const union = unionOf(ropeStep);
    if (union === "all") return void finish(done, null, basin);
    mistake(fill(ropeClaimWrong, { v: showSurd(union) }), null, basin);
  };

  /** A judging plaque of the current step. */
  const press = (id: string) => {
    if (!idle()) return;
    match(flow.step())
      .with({ kind: "judge" }, (judgeStep) => (id.startsWith("verdict:") ? judge(judgeStep, id.slice(8) as Clause) : undefined))
      .with({ kind: "compare" }, (compareStep) => (id.startsWith("cmp:") ? compare(compareStep, id.slice(4) as "left" | "right" | "same") : undefined))
      .with({ kind: "sum" }, (sumStep) => (id === "claim" ? sumClaim(sumStep) : undefined))
      .with({ kind: "rope" }, (ropeStep) =>
        match(id)
          .with("tie", () => tie(ropeStep))
          .with("claim", () => ropeClaim(ropeStep))
          .with("rule", () => day(ropeStep, "rule"))
          .otherwise(() => (id.startsWith("day:") ? day(ropeStep, Number(id.slice(4))) : undefined))
      )
      .otherwise(() => undefined);
  };

  return { press };
}

export type Verdicts = ReturnType<typeof createVerdicts>;
