import { map } from "lodash-es";
import { match } from "ts-pattern";
import { windowOf } from "./marks";
import {
  addRational,
  multiplyRational,
  rationalToNumber,
  parseRational,
  makeRational,
  type Rational,
} from "./fractions";
import { numberSurd, parseSurd } from "./surd";
import type { SessionState } from "./state";
import type { Specification, HigherStep, JudgeStep, CompareStep, SumStep } from "./types";

/**
 * Which marks each post shows. Zoom 0 shows the level's base window;
 * deeper zooms centre on what the step is about: the water line while
 * filling, the gap between Om Ilyas's mark and the water line, the middle
 * of two compared lines (so both posts show the same marks), the asked mark
 * on the canal, or the flood rope.
 */

export const gridOf = ({ grid }: Specification): Rational[] => map(grid, parseRational);

const baseCentre = ({ base, grid }: Specification) =>
  rationalToNumber(addRational(parseRational(base), multiplyRational(makeRational(4), parseRational(grid[0]))));

export function focusOf(specification: Specification, state: SessionState, post: string): number {
  const { steps } = specification;
  const step = steps[state.step] ?? steps[0];
  const level = (id: string) => numberSurd(state.levels[id]);
  const whenHigher = ({ basin, ask }: HigherStep) =>
    basin === post ? (numberSurd(parseSurd(ask)) + level(post)) / 2 : level(post);
  const whenJudge = ({ focus }: JudgeStep) => (focus ? numberSurd(parseSurd(focus)) : baseCentre(specification));
  const whenCompare = ({ left, right }: CompareStep) => (level(left) + level(right)) / 2;
  const whenSum = ({ canal, ask }: SumStep) => (canal === post ? numberSurd(parseSurd(ask)) : level(post));
  const whenRope = () => (state.rope ? numberSurd(state.rope) : level(post));
  const whenFill = () => level(post);
  return match(step)
    .with({ kind: "higher" }, whenHigher)
    .with({ kind: "judge" }, whenJudge)
    .with({ kind: "compare" }, whenCompare)
    .with({ kind: "sum" }, whenSum)
    .with({ kind: "rope" }, whenRope)
    .with({ kind: "fill" }, whenFill)
    .exhaustive();
}

export const windowFor = (specification: Specification, state: SessionState, post: string): Rational[] =>
  windowOf(
    gridOf(specification),
    state.zoom,
    parseRational(specification.base),
    focusOf(specification, state, post),
    state.count
  );
