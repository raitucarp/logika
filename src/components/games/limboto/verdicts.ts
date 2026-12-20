import { constant, findIndex } from "lodash-es";
import { match } from "ts-pattern";
import { gridOf } from "./focus";
import type { Flow } from "./flow";
import { clauseOf, witness } from "./marks";
import { parseRational, showRational } from "./fractions";
import { unionOf } from "./rules";
import type { SessionState } from "./state";
import { below, compareSurd, parseSurd, showSurd } from "./surd";
import { fill, nameOf, say } from "./text";
import type { Clause, CompareStep, JudgeStep, Labels, RopeStep, Specification, SumStep } from "./types";

type Tone = "good" | "bad";

type PickChoice = "left" | "right" | "same";

/**
 * The plaques that judge rather than move water. A proposal is a cut, or
 * breaks one clause (empty, whole post, a dry mark under a wet one, a
 * highest wet mark). A compare names the higher basin (more wet marks) or
 * "same height" (the same set). A canal mark at or above the canal's water
 * line cannot be split. The flood rope belongs at the union of the season's
 * wet marks: not lower than any day (an upper bound), not higher than
 * needed (the least one), and nowhere when the water rose without end.
 */
export function createVerdicts(specification: Specification, labels: Labels, state: SessionState, flow: Flow) {
  const {
    judgeRight,
    judgeWrong,
    verdict,
    compareWitness,
    compareWrongSame,
    compareWrong,
    sumClaimWrong,
    ropeTied,
    ropeFirst,
    ropeEndless,
    dayNumber,
    dayLater,
    ropeLow,
    ropeHigh,
    ropeClaimWrong,
  } = labels;
  const { toast, mistake, finish, synchronize, idle } = flow;
  const grid = gridOf(specification);
  const lit = (rational: ReturnType<typeof witness>, tone: Tone) => (rational ? { marks: [rational], tone } : null);

  const judge = ({ show, why, basin }: JudgeStep, pick: Clause) => {
    if (pick === clauseOf(show)) return void finish(fill(judgeRight, { why }), null, basin);
    mistake(fill(judgeWrong, { pick: verdict[pick], why }), null, basin);
  };

  const compare = (compareStep: CompareStep, pick: PickChoice) => {
    const { left, right, done } = compareStep;
    const comparison = compareSurd(state.levels[left], state.levels[right]);
    const want = match(comparison)
      .when(constant(comparison > 0), constant("left"))
      .when(constant(comparison < 0), constant("right"))
      .otherwise(constant("same"));
    const [high, low] = comparison > 0 ? [left, right] : [right, left];
    const mark = witness(state.levels[low], state.levels[high], grid);
    const variables = {
      hi: nameOf(specification, high),
      lo: nameOf(specification, low),
      mark: mark ? showRational(mark) : "",
    };
    if (state.phase === "witness") return toast(fill(compareWitness, variables), "info");
    if (pick !== want)
      return mistake(fill(want === "same" ? compareWrongSame : compareWrong, variables), lit(mark, "bad"), high);
    if (want === "same") return void finish(done, null, left);
    state.phase = "witness";
    toast(fill(compareWitness, variables), "info");
    synchronize();
  };

  const sumClaim = (sumStep: SumStep) => {
    const { canal, done } = sumStep;
    const ask = parseRational(sumStep.ask);
    const variables = { ask: say(sumStep.ask), c: nameOf(specification, canal), v: showSurd(state.levels[canal]) };
    if (below(ask, state.levels[canal]))
      return mistake(fill(sumClaimWrong, variables), { marks: [ask], tone: "bad" }, canal);
    void finish(fill(done, variables), null, canal);
  };

  /** Ties the rope at a day's mud line, or (the rule plaque) at the limit of an endless approach. */
  const day = ({ limit, days }: RopeStep, dayIndex: number | "rule") => {
    const heightText = dayIndex === "rule" ? limit : days[dayIndex];
    if (heightText === undefined) return;
    state.rope = parseSurd(heightText);
    toast(fill(ropeTied, { v: say(heightText) }), "info");
    synchronize();
  };

  const tie = (ropeStep: RopeStep) => {
    const { basin, days, done } = ropeStep;
    const { rope } = state;
    if (!rope) return toast(ropeFirst, "info");
    const union = unionOf(ropeStep);
    if (union === "all") return mistake(ropeEndless, null, basin);
    const comparison = compareSurd(rope, union);
    if (comparison === 0) return void finish(fill(done, { v: showSurd(union) }), null, basin);
    const mark = comparison < 0 ? witness(rope, union, grid) : witness(union, rope, grid);
    const isMarkWetOnDay = (day: string) => !!mark && below(mark, parseSurd(day));
    const wetDay = findIndex(days, isMarkWetOnDay);
    const when = wetDay >= 0 ? fill(dayNumber, { n: wetDay + 1 }) : dayLater;
    const variables = { mark: mark ? showRational(mark) : "", when, v: showSurd(rope) };
    mistake(fill(comparison < 0 ? ropeLow : ropeHigh, variables), lit(mark, "bad"), basin);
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
    const whenJudge = (judgeStep: JudgeStep) =>
      id.startsWith("verdict:") ? judge(judgeStep, id.slice(8) as Clause) : undefined;
    const whenCompare = (compareStep: CompareStep) =>
      id.startsWith("cmp:") ? compare(compareStep, id.slice(4) as "left" | "right" | "same") : undefined;
    const whenSum = (sumStep: SumStep) => (id === "claim" ? sumClaim(sumStep) : undefined);
    const whenRope = (ropeStep: RopeStep) => {
      const whenTie = () => tie(ropeStep);
      const whenClaim = () => ropeClaim(ropeStep);
      const whenRule = () => day(ropeStep, "rule");
      const otherwiseTieDay = () => (id.startsWith("day:") ? day(ropeStep, Number(id.slice(4))) : undefined);
      return match(id).with("tie", whenTie).with("claim", whenClaim).with("rule", whenRule).otherwise(otherwiseTieDay);
    };
    match(flow.step())
      .with({ kind: "judge" }, whenJudge)
      .with({ kind: "compare" }, whenCompare)
      .with({ kind: "sum" }, whenSum)
      .with({ kind: "rope" }, whenRope)
      .otherwise(constant(undefined));
  };

  return { press };
}

export type Verdicts = ReturnType<typeof createVerdicts>;
