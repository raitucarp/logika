import { difference, filter, includes } from "lodash-es";
import type { Assign } from "./types";

/**
 * Pure rules of the saf. A formation is a function f from the dancers
 * (domain) to the unrolled mats (codomain): each dancer's sash ends on one
 * mat. Surjective: no mat is left empty. Injective: no mat holds two
 * dancers. Bijective: both, so every mat calls back exactly one dancer.
 */
export interface Formation {
  readonly dancers: string[];
  /** Unrolled mats: the codomain. */
  readonly rugs: string[];
  readonly assign: Assign;
}

export const formationOf = (dancers: string[], rugs: string[], rolled: string[], assign: Assign): Formation => ({
  dancers,
  rugs: difference(rugs, rolled),
  assign,
});

/** Dancers whose sashes end on mat m (its preimage). */
export const dancersOnRug = (formation: Formation, rug: string) => {
  const landsOnRug = (dancer: string) => formation.assign[dancer] === rug;
  return filter(formation.dancers, landsOnRug);
};

/** Dancers not yet on an unrolled mat (f is not yet a function into the mats). */
export const unplaced = (formation: Formation) => {
  const isUnplacedDancer = (dancer: string) => !includes(formation.rugs, formation.assign[dancer]);
  return filter(formation.dancers, isUnplacedDancer);
};

/** Witnesses that f is not surjective: mats nobody lands on. */
export const emptyRugs = (formation: Formation) => {
  const isEmptyRug = (rug: string) => dancersOnRug(formation, rug).length === 0;
  return filter(formation.rugs, isEmptyRug);
};

/** Witnesses that f is not injective: mats two or more dancers share. */
export const sharedRugs = (formation: Formation) => {
  const isLengthAboveTwo = (rug: string) => dancersOnRug(formation, rug).length >= 2;
  return filter(formation.rugs, isLengthAboveTwo);
};

export const isSurjective = (formation: Formation) => emptyRugs(formation).length === 0;

export const isInjective = (formation: Formation) => sharedRugs(formation).length === 0;

export const isBijective = (formation: Formation) =>
  unplaced(formation).length === 0 && isSurjective(formation) && isInjective(formation);
