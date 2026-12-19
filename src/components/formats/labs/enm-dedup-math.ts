import { filter, indexOf, map, reduce, take } from "lodash-es";

/** One step of the construction: f(i) = x is either new (it becomes g(j)) or a repeat of g(j). */
export interface DedupStep {
  /** Position in the redundant list f, from 1. */
  readonly i: number;
  readonly x: number;
  readonly kind: "new" | "repeat";
  /** Its position in the clean list g, from 1. */
  readonly j: number;
}

interface DedupWalk {
  readonly g: number[];
  readonly steps: DedupStep[];
}

/**
 * The source's construction: g(1) = f(1), and g(k + 1) is the first value of f(1), f(2), … not already
 * among g(1), …, g(k). Each f(i) is checked once, in order.
 */
export function dedupSteps(values: number[]): DedupStep[] {
  const { steps: allSteps } = reduce<number, DedupWalk>(
    values,
    ({ g, steps }, x, idx) => {
      const seen = indexOf(g, x);
      const step: DedupStep =
        seen >= 0 ? { i: idx + 1, x, kind: "repeat", j: seen + 1 } : { i: idx + 1, x, kind: "new", j: g.length + 1 };
      return { g: seen >= 0 ? g : [...g, x], steps: [...steps, step] };
    },
    { g: [], steps: [] }
  );
  return allSteps;
}

/** The clean list g after the first `done` steps. */
export const cleanAfter = (steps: DedupStep[], done: number) => map(filter(take(steps, done), { kind: "new" }), "x");
