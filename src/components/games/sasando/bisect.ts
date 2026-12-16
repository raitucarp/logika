import { find, last, map, maxBy } from "lodash-es";
import type { Flow } from "./flow";
import { cmp, lt, mul, parse, sub, toNum } from "./rat";
import { bisectTurn } from "./rules";
import type { SessionState } from "./state";
import { fill, num, numOf } from "./text";
import type { BisectStep, Labels } from "./types";

/**
 * Actions of the completeness steps. Each turn the midpoint a of the two
 * pegs is struck and tested against S: if every member of S lies at or
 * below a, the upper peg comes down to a; if some member lies at or above
 * a, the lower peg comes up to a (both, when a is the highest member). The
 * gap halves each turn; the pegs "meet" once it is below the tolerance.
 */
export function createBisect(labels: Labels, state: SessionState, flow: Flow) {
  const cur = () => (flow.step().kind === "bisect" ? (flow.step() as BisectStep) : null);
  const pegs = (s: BisectStep) => ({ f: last(state.f) ?? parse(s.p), g: last(state.g) ?? parse(s.q) });

  /** Why a claimed move is wrong, told by the set itself. */
  const whyWrong = (s: BisectStep, dir: "down" | "up", a: ReturnType<typeof parse>) => {
    const vars = { a: num(labels, a) };
    if (s.set.kind === "sq") {
      const sq = { ...vars, sq: num(labels, mul(a, a)), r: s.set.r };
      return fill(dir === "down" ? labels.downWrongSq : labels.upWrongSq, sq);
    }
    const tones = map(s.set.tones, parse);
    const above = find(tones, (t) => lt(a, t));
    const top = maxBy(tones, toNum);
    return dir === "down"
      ? fill(labels.downWrongTones, { ...vars, t: above ? num(labels, above) : "" })
      : fill(labels.upWrongTones, { ...vars, t: top ? num(labels, top) : "" });
  };

  const test = (dir: "down" | "up") => {
    const s = cur();
    if (!s || !flow.idle()) return;
    const { f, g } = pegs(s);
    const n = state.f.length - 1;
    const turn = bisectTurn(s.set, f, g);
    const claim = dir === "down" ? turn.t.allBelow : turn.t.someAbove;
    if (!claim) return flow.mistake(whyWrong(s, dir, turn.a), n);
    Object.assign(state, { f: [...state.f, turn.f], g: [...state.g, turn.g] });
    flow.spend();
    const both = turn.t.allBelow && turn.t.someAbove;
    const text = both ? labels.bothMove : dir === "down" ? labels.downRight : labels.upRight;
    flow.good(Math.min(n + 1, s.turns - 1), fill(text, { a: num(labels, turn.a), gap: num(labels, sub(turn.f, turn.g)) }));
  };

  const meet = () => {
    const s = cur();
    if (!s || !flow.idle()) return;
    const { f, g } = pegs(s);
    const gap = sub(f, g);
    const vars = { gap: num(labels, gap), eps: numOf(labels, s.eps), f: num(labels, f), g: num(labels, g) };
    if (cmp(gap, parse(s.eps)) >= 0) return flow.mistake(fill(labels.meetEarly, vars), state.f.length - 1);
    void flow.finish(fill(s.why, vars), state.f.length - 1);
  };

  return { test, meet };
}

export type Bisect = ReturnType<typeof createBisect>;
