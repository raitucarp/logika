import { filter, includes, map, sortBy } from "lodash-es";
import type { CutLevel, CutUnionWords, CutFraction } from "@/data/schema/cuts-lab";
import { fraction, integer, sub } from "./cut-fraction";
import { approximateReal, fromValue, rational, type Real } from "./cut-real";
import { below, between, nearTop } from "./cut-set";
import { coveringStep, highest, judgeBeta } from "./cut-operations";

interface ReadApproximateRealInput {
  level: Real;
}

export type UnionMode = "finite" | "endless";

/** A flood drawn on the bench: its level and its plain name. */
export interface Flood {
  readonly id: string;
  readonly level: Real;
}

const createEndlessFlood = ({ numerator, denominator }: CutFraction, index: number) => ({
  id: `step-${index}`,
  level: rational(fraction(numerator, denominator)),
});

/** The floods of the chosen mode, lowest first. */
export function floodsOf(words: CutUnionWords, mode: UnionMode, chosen: string[]): Flood[] {
  if (mode === "endless") return map(words.endless.steps, createEndlessFlood);
  const isInChosen = ({ id }: CutLevel) => includes(chosen, id);
  const picked: CutLevel[] = filter(words.floods, isInChosen);
  const createFlood = ({ id, value }: CutLevel) => ({ id, level: fromValue(value) });
  const readApproximateReal = ({ level }: ReadApproximateRealInput) => approximateReal(level);
  return sortBy(map(picked, createFlood), readApproximateReal);
}

/**
 * Everything the bench shows for a set S of floods: λ = ⋃S, the witnesses of the proof that λ is a cut, and the
 * verdict on a proposed upper bound β. Null when S is empty (then ⋃S = ∅ is no cut).
 */
export function unionView(words: CutUnionWords, mode: UnionMode, floods: Flood[], beta: Real | null) {
  const levels = map(floods, "level");
  const top = highest(levels);
  if (!top) return null;
  const lambda = mode === "endless" ? fromValue(words.endless.limit) : top;
  /** The sample flood α holding the sample mark q: the highest one, or in the endless run the second step. */
  const isEndless = mode === "endless";
  const secondStep = words.endless.steps[1];
  const endlessMark = secondStep ? fraction(secondStep.numerator, secondStep.denominator) : integer(0);
  const sampleMark = isEndless ? endlessMark : nearTop(below(top)[0]);
  const cover = sampleMark && isEndless ? coveringStep(sampleMark, words.endless.steps) : null;
  const alpha = cover ? rational(fraction(cover.step.numerator, cover.step.denominator)) : top;
  return {
    lambda,
    alpha,
    member: sampleMark,
    outside: fraction(words.bound.numerator, words.bound.denominator),
    p: sampleMark ? sub(sampleMark, integer(1)) : null,
    q: sampleMark,
    bigger: sampleMark ? between(rational(sampleMark), alpha) : null,
    beta: beta ? judgeBeta(beta, levels, lambda) : null,
  };
}
