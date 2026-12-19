import { match } from "ts-pattern";
import { windowFor } from "./focus";
import type { Flow } from "./flow";
import { cmpQ, parseQ, showQ, subQ, type Q } from "./q";
import type { SessionState } from "./state";
import { below, cmpSurd, rat } from "./surd";
import { fill, nameOf, say } from "./text";
import type { CompareStep, HigherStep, Labels, Spec, SumStep } from "./types";

/**
 * Clicks on the marks of a post. Om Ilyas's "highest wet mark" is answered
 * with a higher wet mark (a cut has no maximum); a compare is backed by a
 * mark wet in the higher basin and dry in the lower (α ⊊ β); a canal mark
 * is split into a wet mark of one basin plus a wet mark of the other
 * (α + β = {p + q}); in a flood season a click ties the rope at that mark.
 */
export function createProbe(spec: Spec, labels: Labels, state: SessionState, flow: Flow) {
  const { idle, higherDry, higherLow, cmpPick, cmpNotWet, cmpBothWet, sumPick, sumNotA, sumRest, ropeTied } = labels;
  const { toast, mistake, finish, sync } = flow;
  const good = (rational: Q) => ({ marks: [rational], tone: "good" as const });
  const bad = (rational: Q) => ({ marks: [rational], tone: "bad" as const });

  const higher = (higherStep: HigherStep, post: string, rational: Q) => {
    const { basin, ask, done } = higherStep;
    if (post !== basin) return toast(idle, "info");
    const vars = { mark: showQ(rational), ask: say(ask) };
    if (!below(rational, state.levels[post])) return mistake(fill(higherDry, vars), bad(rational), post);
    if (cmpQ(rational, parseQ(ask)) <= 0) return mistake(fill(higherLow, vars), bad(rational), post);
    void finish(fill(done, vars), good(rational), post);
  };

  const compare = (compareStep: CompareStep, post: string, rational: Q) => {
    const { left, right, done } = compareStep;
    if (state.phase !== "witness") return toast(cmpPick, "info");
    const [hi, lo] = cmpSurd(state.levels[left], state.levels[right]) > 0 ? [left, right] : [right, left];
    const vars = { mark: showQ(rational), hi: nameOf(spec, hi), lo: nameOf(spec, lo) };
    if (!below(rational, state.levels[hi])) return mistake(fill(cmpNotWet, vars), bad(rational), hi);
    if (below(rational, state.levels[lo])) return mistake(fill(cmpBothWet, vars), bad(rational), lo);
    void finish(fill(done, vars), good(rational), post);
  };

  const sum = (sumStep: SumStep, post: string, rational: Q) => {
    const { c, a, b, ask, done } = sumStep;
    if (post === c) return toast(fill(sumPick, { a: nameOf(spec, a), b: nameOf(spec, b) }), "info");
    const other = post === a ? b : a;
    const rest = subQ(parseQ(ask), rational);
    const vars = { mark: showQ(rational), rest: showQ(rest), ask: say(ask), here: nameOf(spec, post), there: nameOf(spec, other) };
    if (!below(rational, state.levels[post])) return mistake(fill(sumNotA, vars), bad(rational), post);
    if (!below(rest, state.levels[other])) return mistake(fill(sumRest, vars), { marks: [rational, rest], tone: "bad" }, other);
    void finish(fill(done, vars), { marks: [rational, rest], tone: "good" }, c);
  };

  const rope = (post: string, basin: string, rational: Q) => {
    if (post !== basin) return toast(idle, "info");
    state.rope = rat(rational);
    toast(fill(ropeTied, { v: showQ(rational) }), "info");
    sync();
  };

  /** A click on the i-th visible mark of a post. */
  const click = (post: string, index: number) => {
    if (!flow.idle()) return;
    const rational = windowFor(spec, state, post)[index];
    if (!rational) return;
    match(flow.step())
      .with({ kind: "higher" }, (higherStep) => higher(higherStep, post, rational))
      .with({ kind: "compare" }, (compareStep) => compare(compareStep, post, rational))
      .with({ kind: "sum" }, (sumStep) => sum(sumStep, post, rational))
      .with({ kind: "rope" }, ({ basin }) => rope(post, basin, rational))
      .otherwise(() => toast(idle, "info"));
  };

  return { click };
}

export type Probe = ReturnType<typeof createProbe>;
