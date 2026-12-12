import { find, isEmpty, last, reject } from "lodash-es";
import { match } from "ts-pattern";
import type { GraphFocus } from "./prop-witness";
import { findWitness } from "./prop-relation-math";
import { hasPair, minus, product, sortPairs, type Pair, type Route } from "./ops-relation-math";

/** One row of the stepper: Rⁿ, the pairs it adds to the running union, and that union so far. */
export interface PowerStep {
  n: number;
  power: Pair[];
  fresh: Pair[];
  union: Pair[];
}

const MAX_STEPS = 12;

/**
 * R¹ = R, Rⁿ⁺¹ = Rⁿ | R, collected until a power adds nothing new. Once Rⁿ ⊆ R¹ ∪ … ∪ Rⁿ⁻¹ every
 * later power is inside the union too, so the last row's union is R⁺. The final row is the one that
 * added nothing (its `fresh` is empty); the cap only guards against bad input.
 */
export function powerSteps(domain: string[], rel: Pair[]): PowerStep[] {
  const first: PowerStep = { n: 1, power: sortPairs(domain, rel), fresh: sortPairs(domain, rel), union: sortPairs(domain, rel) };
  const grow = (steps: PowerStep[]): PowerStep[] => {
    const prev = last(steps) as PowerStep;
    if (isEmpty(prev.fresh) || steps.length >= MAX_STEPS) return steps;
    const power = product(domain, prev.power, rel);
    const fresh = minus(power, prev.union);
    return grow([...steps, { n: prev.n + 1, power, fresh, union: sortPairs(domain, [...prev.union, ...fresh]) }]);
  };
  return grow([first]);
}

/** R⁺ = ⋃ Rⁿ for n ≥ 1. */
export const transitiveClosure = (domain: string[], rel: Pair[]): Pair[] => (last(powerSteps(domain, rel)) as PowerStep).union;

/** A chain x → y → z of the relation whose shortcut ⟨x, z⟩ is missing, or `null` when it is transitive. */
export function brokenChain(domain: string[], rel: Pair[]): Route | null {
  const w = findWitness("transitive", domain, rel);
  return w !== null && w.kind === "chain" ? { x: w.x, y: w.y, z: w.z } : null;
}

/** What happens when one thread is pulled out of R⁺. */
export type PullVerdict = { kind: "own"; pair: Pair } | { kind: "breaks"; pair: Pair; chain: Route } | { kind: "none" };

/**
 * A pair of R itself cannot go: any relation containing R keeps it. Any other pair of R⁺ has a
 * chain x → y → z left in R⁺ without it, so R⁺ minus that pair is no longer transitive.
 */
export function pullVerdict(domain: string[], rel: Pair[], closure: Pair[], pulled: Pair): PullVerdict {
  const [x, y] = pulled;
  if (hasPair(rel, x, y)) return { kind: "own", pair: pulled };
  const chain = brokenChain(domain, reject(closure, (p) => p[0] === x && p[1] === y));
  return chain ? { kind: "breaks", pair: pulled, chain } : { kind: "none" };
}

/** The step where the union stopped growing (the first row with nothing fresh), if it has been reached. */
export const stopStep = (steps: PowerStep[], shown: number): PowerStep | undefined =>
  find(steps.slice(0, shown), (s) => isEmpty(s.fresh));

/** Spotlight of the stepper graph: a pulled thread's verdict, else the pairs the latest power added, else all lit. */
export const closureFocus = (verdict: PullVerdict | null, stopped: boolean, latest: PowerStep): GraphFocus | null =>
  match({ verdict, stopped, first: latest.n === 1 })
    .with({ verdict: { kind: "breaks" } }, ({ verdict: v }) => ({
      present: [[v.chain.x, v.chain.y], [v.chain.y, v.chain.z]] as Pair[],
      missing: [v.pair],
      holds: false,
    }))
    .with({ verdict: { kind: "own" } }, ({ verdict: v }) => ({ present: [v.pair], missing: [], holds: false }))
    .with({ stopped: true }, () => ({ present: [], missing: [], holds: true }))
    .with({ first: true }, () => null)
    .otherwise(() => ({ present: latest.fresh, missing: [], holds: false }));
