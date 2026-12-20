import { constant, find, last, map, maxBy } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { compare, less, multiply, parse, sub, toNumber } from "./rational";
import { bisectTurn } from "./rules";
import type { SessionState } from "./state";
import { fill, number, numberOf } from "./text";
import type { BisectStep, Labels } from "./types";
import type { Rational } from "./rational";

type Direction = "down" | "up";

/**
 * Actions of the completeness steps. Each turn the midpoint a of the two
 * pegs is struck and tested against S: if every member of S lies at or
 * below a, the upper peg comes down to a; if some member lies at or above
 * a, the lower peg comes up to a (both, when a is the highest member). The
 * gap halves each turn; the pegs "meet" once it is below the tolerance.
 */
export function createBisect(labels: Labels, state: SessionState, flow: Flow) {
  const { idle, mistake, spend, good, finish } = flow;
  const { downWrongSquare, upWrongSquare, downWrongTones, upWrongTones, bothMove, downRight, upRight, meetEarly } =
    labels;
  const current = () => (flow.step().kind === "bisect" ? (flow.step() as BisectStep) : null);
  const pegs = ({ upperStart, lowerStart }: BisectStep) => ({
    upperPeg: last(state.upperPegs) ?? parse(upperStart),
    lowerPeg: last(state.lowerPegs) ?? parse(lowerStart),
  });

  /** Why a claimed move is wrong, told by the set itself. */
  const whyWrong = ({ set }: BisectStep, direction: Direction, rational: ReturnType<typeof parse>) => {
    const variables = { a: number(labels, rational) };
    if (set.kind === "sq") {
      const square = { ...variables, sq: number(labels, multiply(rational, rational)), r: set.radicand };
      return fill(direction === "down" ? downWrongSquare : upWrongSquare, square);
    }
    const tones = map(set.tones, parse);
    const isAboveProbe = (candidateRational: Rational) => less(rational, candidateRational);
    const above = find(tones, isAboveProbe);
    const top = maxBy(tones, toNumber);
    return direction === "down"
      ? fill(downWrongTones, { ...variables, t: above ? number(labels, above) : "" })
      : fill(upWrongTones, { ...variables, t: top ? number(labels, top) : "" });
  };

  const test = (direction: Direction) => {
    const bisectStep = current();
    if (!bisectStep || !idle()) return;
    const { upperPeg, lowerPeg } = pegs(bisectStep);
    const lastTurn = state.upperPegs.length - 1;
    const turn = bisectTurn(bisectStep.set, upperPeg, lowerPeg);
    const isClaim = direction === "down" ? turn.age.isAllBelow : turn.age.isSomeAbove;
    if (!isClaim) return mistake(whyWrong(bisectStep, direction, turn.currentRational), lastTurn);
    Object.assign(state, {
      upperPegs: [...state.upperPegs, turn.upperPeg],
      lowerPegs: [...state.lowerPegs, turn.lowerPeg],
    });
    spend();
    const isBoth = turn.age.isAllBelow && turn.age.isSomeAbove;
    const text = match(isBoth)
      .when(constant(isBoth), constant(bothMove))
      .when(constant(direction === "down"), constant(downRight))
      .otherwise(constant(upRight));
    good(
      Math.min(lastTurn + 1, bisectStep.turns - 1),
      fill(text, { a: number(labels, turn.currentRational), gap: number(labels, sub(turn.upperPeg, turn.lowerPeg)) })
    );
  };

  const meet = () => {
    const bisectStep = current();
    if (!bisectStep || !idle()) return;
    const { upperPeg, lowerPeg } = pegs(bisectStep);
    const gap = sub(upperPeg, lowerPeg);
    const variables = {
      gap: number(labels, gap),
      eps: numberOf(labels, bisectStep.epsilon),
      f: number(labels, upperPeg),
      g: number(labels, lowerPeg),
    };
    if (compare(gap, parse(bisectStep.epsilon)) >= 0)
      return mistake(fill(meetEarly, variables), state.upperPegs.length - 1);
    void finish(fill(bisectStep.why, variables), state.upperPegs.length - 1);
  };

  return { test, meet };
}

export type Bisect = ReturnType<typeof createBisect>;
