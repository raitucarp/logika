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
  const { toast, mistake, finish, sync } = flow;
  const good = (m: Q) => ({ marks: [m], tone: "good" as const });
  const bad = (m: Q) => ({ marks: [m], tone: "bad" as const });

  const higher = (s: HigherStep, post: string, m: Q) => {
    if (post !== s.basin) return toast(labels.idle, "info");
    const vars = { mark: showQ(m), ask: say(s.ask) };
    if (!below(m, state.levels[post])) return mistake(fill(labels.higherDry, vars), bad(m), post);
    if (cmpQ(m, parseQ(s.ask)) <= 0) return mistake(fill(labels.higherLow, vars), bad(m), post);
    void finish(fill(s.done, vars), good(m), post);
  };

  const compare = (s: CompareStep, post: string, m: Q) => {
    if (state.phase !== "witness") return toast(labels.cmpPick, "info");
    const [hi, lo] = cmpSurd(state.levels[s.left], state.levels[s.right]) > 0 ? [s.left, s.right] : [s.right, s.left];
    const vars = { mark: showQ(m), hi: nameOf(spec, hi), lo: nameOf(spec, lo) };
    if (!below(m, state.levels[hi])) return mistake(fill(labels.cmpNotWet, vars), bad(m), hi);
    if (below(m, state.levels[lo])) return mistake(fill(labels.cmpBothWet, vars), bad(m), lo);
    void finish(fill(s.done, vars), good(m), post);
  };

  const sum = (s: SumStep, post: string, m: Q) => {
    if (post === s.c) return toast(fill(labels.sumPick, { a: nameOf(spec, s.a), b: nameOf(spec, s.b) }), "info");
    const other = post === s.a ? s.b : s.a;
    const rest = subQ(parseQ(s.ask), m);
    const vars = { mark: showQ(m), rest: showQ(rest), ask: say(s.ask), here: nameOf(spec, post), there: nameOf(spec, other) };
    if (!below(m, state.levels[post])) return mistake(fill(labels.sumNotA, vars), bad(m), post);
    if (!below(rest, state.levels[other])) return mistake(fill(labels.sumRest, vars), { marks: [m, rest], tone: "bad" }, other);
    void finish(fill(s.done, vars), { marks: [m, rest], tone: "good" }, s.c);
  };

  const rope = (post: string, basin: string, m: Q) => {
    if (post !== basin) return toast(labels.idle, "info");
    state.rope = rat(m);
    toast(fill(labels.ropeTied, { v: showQ(m) }), "info");
    sync();
  };

  /** A click on the i-th visible mark of a post. */
  const click = (post: string, i: number) => {
    if (!flow.idle()) return;
    const m = windowFor(spec, state, post)[i];
    if (!m) return;
    match(flow.step())
      .with({ kind: "higher" }, (s) => higher(s, post, m))
      .with({ kind: "compare" }, (s) => compare(s, post, m))
      .with({ kind: "sum" }, (s) => sum(s, post, m))
      .with({ kind: "rope" }, (s) => rope(post, s.basin, m))
      .otherwise(() => toast(labels.idle, "info"));
  };

  return { click };
}

export type Probe = ReturnType<typeof createProbe>;
