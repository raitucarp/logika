import { filter, indexOf, map, reduce, take } from "lodash-es";

/** One step of the construction: f(i) = x is either new (it becomes g(j)) or a repeat of g(j). */
export interface DeduplicateStep {
  /** Position in the redundant list f, from 1. */
  readonly sourcePosition: number;
  readonly x: number;
  readonly kind: "new" | "repeat";
  /** Its position in the clean list g, from 1. */
  readonly cleanPosition: number;
}

interface DeduplicateWalk {
  readonly cleanList: number[];
  readonly steps: DeduplicateStep[];
}

const checkSourceValue = ({ cleanList, steps }: DeduplicateWalk, x: number, index: number) => {
  const seen = indexOf(cleanList, x);
  const step: DeduplicateStep =
    seen >= 0
      ? { sourcePosition: index + 1, x, kind: "repeat", cleanPosition: seen + 1 }
      : { sourcePosition: index + 1, x, kind: "new", cleanPosition: cleanList.length + 1 };
  return { cleanList: seen >= 0 ? cleanList : [...cleanList, x], steps: [...steps, step] };
};

/**
 * The source's construction: g(1) = f(1), and g(k + 1) is the first value of f(1), f(2), … not already
 * among g(1), …, g(k). Each f(i) is checked once, in order.
 */
export function deduplicateSteps(values: number[]): DeduplicateStep[] {
  const { steps: allSteps } = reduce<number, DeduplicateWalk>(values, checkSourceValue, { cleanList: [], steps: [] });
  return allSteps;
}

/** The clean list g after the first `done` steps. */
export const cleanAfter = (steps: DeduplicateStep[], done: number) =>
  map(filter(take(steps, done), { kind: "new" }), "x");
