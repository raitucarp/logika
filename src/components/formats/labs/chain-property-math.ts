import { filter } from "lodash-es";
import { classify, type Assignment, type KindVerdict } from "./function-kind-kind-math";
import { compose, type ChainSets } from "./chain-chain-math";

/** The kinds of f, g and of their composite g ∘ f. */
export interface ChainKinds {
  readonly firstVerdict: KindVerdict;
  readonly secondVerdict: KindVerdict;
  readonly compositeVerdict: KindVerdict;
}

export const chainKinds = (
  { firstSet, secondSet, thirdSet }: ChainSets,
  firstAssignment: Assignment,
  secondAssignment: Assignment
): ChainKinds => ({
  firstVerdict: classify(firstSet, secondSet, firstAssignment),
  secondVerdict: classify(secondSet, thirdSet, secondAssignment),
  compositeVerdict: classify(firstSet, thirdSet, compose(firstSet, firstAssignment, secondAssignment)),
});

/** Two members of A that g ∘ f sends to one z; `atF` says whether f had already merged them. */
export interface CollisionWitness {
  readonly x: string;
  readonly x2: string;
  readonly y: string;
  readonly y2: string;
  readonly z: string;
  readonly isMergedByFirst: boolean;
}

export function collisionWitness(kinds: ChainKinds, assignment: Assignment): CollisionWitness | null {
  const shared = kinds.compositeVerdict.shared[0];
  if (!shared) return null;
  const [x, x2] = shared.dancers;
  return {
    x,
    x2,
    y: assignment[x],
    y2: assignment[x2],
    z: shared.seat,
    isMergedByFirst: assignment[x] === assignment[x2],
  };
}

/** A member z of C that g ∘ f misses, and the members of B that g sends to z (none: g already misses it). */
export interface MissWitness {
  readonly z: string;
  readonly yValues: string[];
}

export function missWitness(sets: ChainSets, kinds: ChainKinds, assignment: Assignment): MissWitness | null {
  const z = kinds.compositeVerdict.emptySeats[0];
  if (z === undefined) return null;
  const isSentToMissed = (y: string) => assignment[y] === z;
  return { z, yValues: filter(sets.secondSet, isSentToMissed) };
}

/** The three rules of the bench: which hypotheses hold, and the conclusion they promise. */
export const ruleStatus = ({ firstVerdict, secondVerdict, compositeVerdict }: ChainKinds) => ({
  injective: {
    isActive: firstVerdict.isInjective && secondVerdict.isInjective,
    isHolding: compositeVerdict.isInjective,
  },
  surjective: {
    isActive: firstVerdict.isSurjective && secondVerdict.isSurjective,
    isHolding: compositeVerdict.isSurjective,
  },
  bijective: {
    isActive: firstVerdict.isBijective && secondVerdict.isBijective,
    isHolding: compositeVerdict.isBijective,
  },
});

/** g ∘ f injective while g is not; g ∘ f surjective while f is not. */
export const looseness = ({ compositeVerdict, secondVerdict, firstVerdict }: ChainKinds) => ({
  isSecondLoose: compositeVerdict.isInjective && !secondVerdict.isInjective,
  isFirstLoose: compositeVerdict.isSurjective && !firstVerdict.isSurjective,
});
