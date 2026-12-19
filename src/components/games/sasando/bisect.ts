import { find, last, map, maxBy } from "lodash-es";
import { match } from "ts-pattern";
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
  const { idle, mistake, spend, good, finish } = flow;
  const { downWrongSq, upWrongSq, downWrongTones, upWrongTones, bothMove, downRight, upRight, meetEarly } = labels;
  const current = () => (flow.step().kind === "bisect" ? (flow.step() as BisectStep) : null);
  const pegs = ({ p, q }: BisectStep) => ({ f: last(state.f) ?? parse(p), g: last(state.g) ?? parse(q) });

  /** Why a claimed move is wrong, told by the set itself. */
  const whyWrong = ({ set }: BisectStep, direction: "down" | "up", rational: ReturnType<typeof parse>) => {
    const vars = { a: num(labels, rational) };
    if (set.kind === "sq") {
      const sq = { ...vars, sq: num(labels, mul(rational, rational)), r: set.r };
      return fill(direction === "down" ? downWrongSq : upWrongSq, sq);
    }
    const tones = map(set.tones, parse);
    const above = find(tones, (candidateRational) => lt(rational, candidateRational));
    const top = maxBy(tones, toNum);
    return direction === "down"
      ? fill(downWrongTones, { ...vars, t: above ? num(labels, above) : "" })
      : fill(upWrongTones, { ...vars, t: top ? num(labels, top) : "" });
  };

  const test = (direction: "down" | "up") => {
    const bisectStep = current();
    if (!bisectStep || !idle()) return;
    const { f, g } = pegs(bisectStep);
    const n = state.f.length - 1;
    const turn = bisectTurn(bisectStep.set, f, g);
    const isClaim = direction === "down" ? turn.t.isAllBelow : turn.t.isSomeAbove;
    if (!isClaim) return mistake(whyWrong(bisectStep, direction, turn.a), n);
    Object.assign(state, { f: [...state.f, turn.f], g: [...state.g, turn.g] });
    spend();
    const isBoth = turn.t.isAllBelow && turn.t.isSomeAbove;
    const text = match(isBoth)
      .when(() => isBoth, () => bothMove)
      .when(() => direction === "down", () => downRight)
      .otherwise(() => upRight);
    good(Math.min(n + 1, bisectStep.turns - 1), fill(text, { a: num(labels, turn.a), gap: num(labels, sub(turn.f, turn.g)) }));
  };

  const meet = () => {
    const bisectStep = current();
    if (!bisectStep || !idle()) return;
    const { f, g } = pegs(bisectStep);
    const gap = sub(f, g);
    const vars = { gap: num(labels, gap), eps: numOf(labels, bisectStep.eps), f: num(labels, f), g: num(labels, g) };
    if (cmp(gap, parse(bisectStep.eps)) >= 0) return mistake(fill(meetEarly, vars), state.f.length - 1);
    void finish(fill(bisectStep.why, vars), state.f.length - 1);
  };

  return { test, meet };
}

export type Bisect = ReturnType<typeof createBisect>;
