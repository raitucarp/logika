import { constant, find, isEmpty, last, reject } from "lodash-es";
import { match } from "ts-pattern";
import type { GraphFocus } from "./prop-witness";
import { findWitness } from "./prop-relation-math";
import { hasPair, minus, product, sortPairs, type Pair, type Route } from "./operations-relation-math";
import type { PropertiesArrow } from "@/data/schema/properties-lab";

interface WhenBreaksInput {
  verdict: { chain: Route; pair: PropertiesArrow };
}

interface WhenVerdictOwnInput {
  verdict: { pair: PropertiesArrow };
}

/** One row of the stepper: Rⁿ, the pairs it adds to the running union, and that union so far. */
export interface PowerStep {
  readonly exponent: number;
  readonly power: Pair[];
  readonly fresh: Pair[];
  readonly union: Pair[];
}

const MAX_STEPS = 12;

/**
 * R¹ = R, Rⁿ⁺¹ = Rⁿ | R, collected until a power adds nothing new. Once Rⁿ ⊆ R¹ ∪ … ∪ Rⁿ⁻¹ every
 * later power is inside the union too, so the last row's union is R⁺. The final row is the one that
 * added nothing (its `fresh` is empty); the cap only guards against bad input.
 */
export function powerSteps(domain: string[], relation: Pair[]): PowerStep[] {
  const first: PowerStep = {
    exponent: 1,
    power: sortPairs(domain, relation),
    fresh: sortPairs(domain, relation),
    union: sortPairs(domain, relation),
  };
  const grow = (steps: PowerStep[], latest: PowerStep): PowerStep[] => {
    if (isEmpty(latest.fresh) || steps.length >= MAX_STEPS) return steps;
    const power = product(domain, latest.power, relation);
    const fresh = minus(power, latest.union);
    const next: PowerStep = {
      exponent: latest.exponent + 1,
      power,
      fresh,
      union: sortPairs(domain, [...latest.union, ...fresh]),
    };
    return grow([...steps, next], next);
  };
  return grow([first], first);
}

/** R⁺ = ⋃ Rⁿ for n ≥ 1. */
export const transitiveClosure = (domain: string[], relation: Pair[]): Pair[] =>
  last(powerSteps(domain, relation))?.union ?? [];

/** A chain x → y → z of the relation whose shortcut ⟨x, z⟩ is missing, or `null` when it is transitive. */
export function brokenChain(domain: string[], relation: Pair[]): Route | null {
  const witness = findWitness("transitive", domain, relation);
  return witness !== null && witness.kind === "chain" ? { x: witness.x, y: witness.y, z: witness.z } : null;
}

/** What happens when one thread is pulled out of R⁺. */
export type PullVerdict = { kind: "own"; pair: Pair } | { kind: "breaks"; pair: Pair; chain: Route } | { kind: "none" };

/**
 * A pair of R itself cannot go: any relation containing R keeps it. Any other pair of R⁺ has a
 * chain x → y → z left in R⁺ without it, so R⁺ minus that pair is no longer transitive.
 */
export function pullVerdict(domain: string[], relation: Pair[], closure: Pair[], pulled: Pair): PullVerdict {
  const [x, y] = pulled;
  if (hasPair(relation, x, y)) return { kind: "own", pair: pulled };
  const isPulledArrow = (arrow: PropertiesArrow) => arrow[0] === x && arrow[1] === y;
  const chain = brokenChain(domain, reject(closure, isPulledArrow));
  return chain ? { kind: "breaks", pair: pulled, chain } : { kind: "none" };
}

const isEmptyFresh = ({ fresh }: PowerStep) => isEmpty(fresh);

/** The step where the union stopped growing (the first row with nothing fresh), if it has been reached. */
export const stopStep = (steps: PowerStep[], shown: number): PowerStep | undefined =>
  find(steps.slice(0, shown), isEmptyFresh);

const whenVerdictOwn = ({ verdict: { pair } }: WhenVerdictOwnInput) => ({
  present: [pair],
  missing: [],
  isHolding: false,
});
const whenStopped = () => ({ present: [], missing: [], isHolding: true });

/** Spotlight of the stepper graph: a pulled thread's verdict, else the pairs the latest power added, else all lit. */
export const closureFocus = (
  verdict: PullVerdict | null,
  hasStopped: boolean,
  { exponent, fresh }: PowerStep
): GraphFocus | null => {
  const whenBreaks = ({
    verdict: {
      chain: { x, y, z },
      pair,
    },
  }: WhenBreaksInput): GraphFocus => ({
    present: [
      [x, y],
      [y, z],
    ],
    missing: [pair],
    isHolding: false,
  });
  const otherwiseFreshOnly = () => ({ present: fresh, missing: [], isHolding: false });
  return match({ verdict, hasStopped, isFirst: exponent === 1 })
    .with({ verdict: { kind: "breaks" } }, whenBreaks)
    .with({ verdict: { kind: "own" } }, whenVerdictOwn)
    .with({ hasStopped: true }, whenStopped)
    .with({ isFirst: true }, constant(null))
    .otherwise(otherwiseFreshOnly);
};
