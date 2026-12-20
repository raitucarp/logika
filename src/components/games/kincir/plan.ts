import { filter, flatMap, map, maxBy } from "lodash-es";
import { REFERENCE, type Shape } from "./layout";
import type { Labels, Specification } from "./types";
import type { Measure, Plan } from "./plan-types";
import { arrangePlan } from "./arrange-plan";

const SCALES = [0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 2, 2.2, 2.4];
const known = new WeakMap<Specification, Partial<Record<Shape, Plan>>>();

const scoreReadablePlan = ({ ui, isStagger, letterPixels }: Plan) =>
  -ui - (isStagger ? 0.05 : 0) + letterPixels * 0.001;

/** The level's arrangement for a canvas shape (planned once per level and shape). */
export function bestPlan(specification: Specification, labels: Labels, shape: Shape, measure: Measure): Plan {
  const mine = known.get(specification) ?? {};
  const cached = mine[shape];
  if (cached) return cached;
  const planAtScale = (scale: number) => {
    const planWithStaggerChoice = (isStagger: boolean) => {
      const planWithRowChoice = (isRow: boolean) =>
        arrangePlan(specification, labels, measure, shape, scale, isStagger, isRow);
      return map([false, true], planWithRowChoice);
    };
    return flatMap([false, true], planWithStaggerChoice);
  };
  const tried = flatMap(SCALES, planAtScale);
  const target = REFERENCE[shape].letterPixels;
  const isLetterPixelsAboveTarget = ({ letterPixels }: Plan) => letterPixels >= target;
  const plenty = filter(tried, isLetterPixelsAboveTarget);
  // Enough letters: keep the biggest pieces (the least text scale gives the most pixels per unit), straight rows first, then the larger letters.
  const plan = plenty.length
    ? (maxBy(plenty, scoreReadablePlan) ?? plenty[0])
    : (maxBy(tried, "letterPixels") ?? tried[0]);
  known.set(specification, { ...mine, [shape]: plan });
  return plan;
}
