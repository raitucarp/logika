import { findIndex } from "lodash-es";
import { match } from "ts-pattern";
import { gridOf } from "./focus";
import type { Flow } from "./flow";
import { clauseOf, witness } from "./marks";
import { parseQ, showQ } from "./q";
import { unionOf } from "./rules";
import type { SessionState } from "./state";
import { below, cmpSurd, parseSurd, showSurd, type Surd } from "./surd";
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
  const { toast, mistake, finish, sync } = flow;
  const grid = gridOf(spec);
  const lit = (m: ReturnType<typeof witness>, tone: "good" | "bad") => (m ? { marks: [m], tone } : null);

  const judge = (s: JudgeStep, pick: Clause) => {
    if (pick === clauseOf(s.show)) return void finish(fill(labels.judgeRight, { why: s.why }), null, s.basin);
    mistake(fill(labels.judgeWrong, { pick: labels.verdict[pick], why: s.why }), null, s.basin);
  };

  const compare = (s: CompareStep, pick: "left" | "right" | "same") => {
    const c = cmpSurd(state.levels[s.left], state.levels[s.right]);
    const want = c > 0 ? "left" : c < 0 ? "right" : "same";
    const [hi, lo] = c > 0 ? [s.left, s.right] : [s.right, s.left];
    const mark = witness(state.levels[lo], state.levels[hi], grid);
    const vars = { hi: nameOf(spec, hi), lo: nameOf(spec, lo), mark: mark ? showQ(mark) : "" };
    if (state.phase === "witness") return toast(fill(labels.cmpWitness, vars), "info");
    if (pick !== want) return mistake(fill(want === "same" ? labels.cmpWrongSame : labels.cmpWrong, vars), lit(mark, "bad"), hi);
    if (want === "same") return void finish(s.done, null, s.left);
    state.phase = "witness";
    toast(fill(labels.cmpWitness, vars), "info");
    sync();
  };

  const sumClaim = (s: SumStep) => {
    const ask = parseQ(s.ask);
    const vars = { ask: say(s.ask), c: nameOf(spec, s.c), v: showSurd(state.levels[s.c]) };
    if (below(ask, state.levels[s.c])) return mistake(fill(labels.sumClaimWrong, vars), { marks: [ask], tone: "bad" }, s.c);
    void finish(fill(s.done, vars), null, s.c);
  };

  /** Ties the rope at a day's mud line, or (the rule plaque) at the limit of an endless approach. */
  const day = (s: RopeStep, i: number | "rule") => {
    const v = i === "rule" ? s.limit : s.days[i];
    if (v === undefined) return;
    state.rope = parseSurd(v);
    toast(fill(labels.ropeTied, { v: say(v) }), "info");
    sync();
  };

  const tie = (s: RopeStep) => {
    const rope = state.rope;
    if (!rope) return toast(labels.ropeFirst, "info");
    const union = unionOf(s);
    if (union === "all") return mistake(labels.ropeEndless, null, s.basin);
    const c = cmpSurd(rope, union);
    if (c === 0) return void finish(fill(s.done, { v: showSurd(union) }), null, s.basin);
    const mark = c < 0 ? witness(rope, union, grid) : witness(union, rope, grid);
    const wetDay = mark ? findIndex(s.days, (d) => below(mark, parseSurd(d))) : -1;
    const when = wetDay >= 0 ? fill(labels.dayN, { n: wetDay + 1 }) : labels.dayLater;
    const vars = { mark: mark ? showQ(mark) : "", when, v: showSurd(rope) };
    mistake(fill(c < 0 ? labels.ropeLow : labels.ropeHigh, vars), lit(mark, "bad"), s.basin);
  };

  const ropeClaim = (s: RopeStep) => {
    const union = unionOf(s);
    if (union === "all") return void finish(s.done, null, s.basin);
    mistake(fill(labels.ropeClaimWrong, { v: showSurd(union as Surd) }), null, s.basin);
  };

  /** A judging plaque of the current step. */
  const press = (id: string) => {
    if (!flow.idle()) return;
    match(flow.step())
      .with({ kind: "judge" }, (s) => (id.startsWith("verdict:") ? judge(s, id.slice(8) as Clause) : undefined))
      .with({ kind: "compare" }, (s) => (id.startsWith("cmp:") ? compare(s, id.slice(4) as "left" | "right" | "same") : undefined))
      .with({ kind: "sum" }, (s) => (id === "claim" ? sumClaim(s) : undefined))
      .with({ kind: "rope" }, (s) =>
        match(id)
          .with("tie", () => tie(s))
          .with("claim", () => ropeClaim(s))
          .with("rule", () => day(s, "rule"))
          .otherwise(() => (id.startsWith("day:") ? day(s, Number(id.slice(4))) : undefined))
      )
      .otherwise(() => undefined);
  };

  return { press };
}

export type Verdicts = ReturnType<typeof createVerdicts>;
