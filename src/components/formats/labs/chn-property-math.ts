import { filter } from "lodash-es";
import { classify, type Assignment, type KindVerdict } from "./fnk-kind-math";
import { compose, type ChainSets } from "./chn-chain-math";

/** The kinds of f, g and of their composite g ∘ f. */
export interface ChainKinds {
  readonly f: KindVerdict;
  readonly g: KindVerdict;
  readonly gf: KindVerdict;
}

export const chainKinds = ({ a, b, c }: ChainSets, f: Assignment, g: Assignment): ChainKinds => ({
  f: classify(a, b, f),
  g: classify(b, c, g),
  gf: classify(a, c, compose(a, f, g)),
});

/** Two members of A that g ∘ f sends to one z; `atF` says whether f had already merged them. */
export interface CollisionWitness {
  readonly x: string;
  readonly x2: string;
  readonly y: string;
  readonly y2: string;
  readonly z: string;
  readonly isAtF: boolean;
}

export function collisionWitness(kinds: ChainKinds, f: Assignment): CollisionWitness | null {
  const shared = kinds.gf.shared[0];
  if (!shared) return null;
  const [x, x2] = shared.dancers;
  return { x, x2, y: f[x], y2: f[x2], z: shared.mat, isAtF: f[x] === f[x2] };
}

/** A member z of C that g ∘ f misses, and the members of B that g sends to z (none: g already misses it). */
export interface MissWitness {
  readonly z: string;
  readonly ys: string[];
}

export function missWitness(sets: ChainSets, kinds: ChainKinds, g: Assignment): MissWitness | null {
  const z = kinds.gf.emptyMats[0];
  if (z === undefined) return null;
  return { z, ys: filter(sets.b, (y) => g[y] === z) };
}

/** The three rules of the bench: which hypotheses hold, and the conclusion they promise. */
export const ruleStatus = ({ f, g, gf }: ChainKinds) => ({
  injective: { isActive: f.isInjective && g.isInjective, isHolding: gf.isInjective },
  surjective: { isActive: f.isSurjective && g.isSurjective, isHolding: gf.isSurjective },
  bijective: { isActive: f.isBijective && g.isBijective, isHolding: gf.isBijective },
});

/** g ∘ f injective while g is not; g ∘ f surjective while f is not. */
export const looseness = ({ gf, g, f }: ChainKinds) => ({
  isGLoose: gf.isInjective && !g.isInjective,
  isFLoose: gf.isSurjective && !f.isSurjective,
});
