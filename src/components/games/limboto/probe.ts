import { match } from "ts-pattern";
import { windowFor } from "./focus";
import type { Flow } from "./flow";
import { compareRational, parseRational, showRational, subtractRational, type Rational } from "./fractions";
import type { SessionState } from "./state";
import { below, compareSurd, otherRational } from "./surd";
import { fill, nameOf, say } from "./text";
import type { CompareStep, HigherStep, Labels, Specification, SumStep, RopeStep } from "./types";

/**
 * Clicks on the marks of a post. Om Ilyas's "highest wet mark" is answered
 * with a higher wet mark (a cut has no maximum); a compare is backed by a
 * mark wet in the higher basin and dry in the lower (α ⊊ β); a canal mark
 * is split into a wet mark of one basin plus a wet mark of the other
 * (α + β = {p + q}); in a flood season a click ties the rope at that mark.
 */
export function createProbe(specification: Specification, labels: Labels, state: SessionState, flow: Flow) {
  const {
    idle,
    higherDry,
    higherLow,
    comparePick,
    compareNotWet,
    compareBothWet,
    sumPick,
    sumNotFirst,
    sumRest,
    ropeTied,
  } = labels;
  const { toast, mistake, finish, synchronize } = flow;
  const good = (rational: Rational) => ({ marks: [rational], tone: "good" as const });
  const bad = (rational: Rational) => ({ marks: [rational], tone: "bad" as const });

  const higher = (higherStep: HigherStep, post: string, rational: Rational) => {
    const { basin, ask, done } = higherStep;
    if (post !== basin) return toast(idle, "info");
    const variables = { mark: showRational(rational), ask: say(ask) };
    if (!below(rational, state.levels[post])) return mistake(fill(higherDry, variables), bad(rational), post);
    if (compareRational(rational, parseRational(ask)) <= 0)
      return mistake(fill(higherLow, variables), bad(rational), post);
    void finish(fill(done, variables), good(rational), post);
  };

  const compare = (compareStep: CompareStep, post: string, rational: Rational) => {
    const { left, right, done } = compareStep;
    if (state.phase !== "witness") return toast(comparePick, "info");
    const [high, low] = compareSurd(state.levels[left], state.levels[right]) > 0 ? [left, right] : [right, left];
    const variables = { mark: showRational(rational), hi: nameOf(specification, high), lo: nameOf(specification, low) };
    if (!below(rational, state.levels[high])) return mistake(fill(compareNotWet, variables), bad(rational), high);
    if (below(rational, state.levels[low])) return mistake(fill(compareBothWet, variables), bad(rational), low);
    void finish(fill(done, variables), good(rational), post);
  };

  const sum = (sumStep: SumStep, post: string, rational: Rational) => {
    const { canal, firstBasin, secondBasin, ask, done } = sumStep;
    if (post === canal)
      return toast(
        fill(sumPick, { a: nameOf(specification, firstBasin), b: nameOf(specification, secondBasin) }),
        "info"
      );
    const other = post === firstBasin ? secondBasin : firstBasin;
    const rest = subtractRational(parseRational(ask), rational);
    const variables = {
      mark: showRational(rational),
      rest: showRational(rest),
      ask: say(ask),
      here: nameOf(specification, post),
      there: nameOf(specification, other),
    };
    if (!below(rational, state.levels[post])) return mistake(fill(sumNotFirst, variables), bad(rational), post);
    if (!below(rest, state.levels[other]))
      return mistake(fill(sumRest, variables), { marks: [rational, rest], tone: "bad" }, other);
    void finish(fill(done, variables), { marks: [rational, rest], tone: "good" }, canal);
  };

  const rope = (post: string, basin: string, rational: Rational) => {
    if (post !== basin) return toast(idle, "info");
    state.rope = otherRational(rational);
    toast(fill(ropeTied, { v: showRational(rational) }), "info");
    synchronize();
  };

  /** A click on the i-th visible mark of a post. */
  const click = (post: string, index: number) => {
    if (!flow.idle()) return;
    const rational = windowFor(specification, state, post)[index];
    if (!rational) return;
    const whenHigher = (higherStep: HigherStep) => higher(higherStep, post, rational);
    const whenCompare = (compareStep: CompareStep) => compare(compareStep, post, rational);
    const whenSum = (sumStep: SumStep) => sum(sumStep, post, rational);
    const whenRope = ({ basin }: RopeStep) => rope(post, basin, rational);
    const otherwiseIdleToast = () => toast(idle, "info");
    match(flow.step())
      .with({ kind: "higher" }, whenHigher)
      .with({ kind: "compare" }, whenCompare)
      .with({ kind: "sum" }, whenSum)
      .with({ kind: "rope" }, whenRope)
      .otherwise(otherwiseIdleToast);
  };

  return { click };
}

export type Probe = ReturnType<typeof createProbe>;
