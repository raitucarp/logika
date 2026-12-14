import { filter } from "lodash-es";
import { classify, type Assignment, type KindVerdict } from "./fnk-kind-math";
import { compose, type ChainSets } from "./chn-chain-math";

/** The kinds of f, g and of their composite g ∘ f. */
export interface ChainKinds {
  f: KindVerdict;
  g: KindVerdict;
  gf: KindVerdict;
}

export const chainKinds = (sets: ChainSets, f: Assignment, g: Assignment): ChainKinds => ({
  f: classify(sets.a, sets.b, f),
  g: classify(sets.b, sets.c, g),
  gf: classify(sets.a, sets.c, compose(sets.a, f, g)),
});

/** Two members of A that g ∘ f sends to one z; `atF` says whether f had already merged them. */
export interface CollisionWitness {
  x: string;
  x2: string;
  y: string;
  y2: string;
  z: string;
  atF: boolean;
}

export function collisionWitness(kinds: ChainKinds, f: Assignment): CollisionWitness | null {
  const shared = kinds.gf.shared[0];
  if (!shared) return null;
  const [x, x2] = shared.dancers;
  return { x, x2, y: f[x], y2: f[x2], z: shared.mat, atF: f[x] === f[x2] };
}

/** A member z of C that g ∘ f misses, and the members of B that g sends to z (none: g already misses it). */
export interface MissWitness {
  z: string;
  ys: string[];
}

export function missWitness(sets: ChainSets, kinds: ChainKinds, g: Assignment): MissWitness | null {
  const z = kinds.gf.emptyMats[0];
  if (z === undefined) return null;
  return { z, ys: filter(sets.b, (y) => g[y] === z) };
}

/** The three rules of the bench: which hypotheses hold, and the conclusion they promise. */
export const ruleStatus = (kinds: ChainKinds) => ({
  injective: { active: kinds.f.injective && kinds.g.injective, holds: kinds.gf.injective },
  surjective: { active: kinds.f.surjective && kinds.g.surjective, holds: kinds.gf.surjective },
  bijective: { active: kinds.f.bijective && kinds.g.bijective, holds: kinds.gf.bijective },
});

/** g ∘ f injective while g is not; g ∘ f surjective while f is not. */
export const looseness = (kinds: ChainKinds) => ({
  looseG: kinds.gf.injective && !kinds.g.injective,
  looseF: kinds.gf.surjective && !kinds.f.surjective,
});
