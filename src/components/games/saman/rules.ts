import { difference, every, filter, includes, some, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import type { Assign, Contract, RoundKind } from "./types";

/**
 * Pure rules of the saf. A formation is a function f from the dancers
 * (domain) to the unrolled mats (codomain): each dancer's sash ends on one
 * mat. Surjective: no mat is left empty. Injective: no mat holds two
 * dancers. Bijective: both, so every mat calls back exactly one dancer.
 */

export interface Formation {
  readonly dancers: string[];
  /** Unrolled mats: the codomain. */
  readonly mats: string[];
  readonly assign: Assign;
}

export const formationOf = (dancers: string[], mats: string[], rolled: string[], assign: Assign): Formation => ({
  dancers,
  mats: difference(mats, rolled),
  assign,
});

/** Dancers whose sashes end on mat m (its preimage). */
export const onMat = (formation: Formation, m: string) => filter(formation.dancers, (dancer) => formation.assign[dancer] === m);
/** Dancers not yet on an unrolled mat (f is not yet a function into the mats). */
export const unplaced = (formation: Formation) => filter(formation.dancers, (dancer) => !includes(formation.mats, formation.assign[dancer]));
/** Witnesses that f is not surjective: mats nobody lands on. */
export const emptyMats = (formation: Formation) => filter(formation.mats, (mat) => onMat(formation, mat).length === 0);
/** Witnesses that f is not injective: mats two or more dancers share. */
export const sharedMats = (formation: Formation) => filter(formation.mats, (mat) => onMat(formation, mat).length >= 2);

export const isSurjective = (formation: Formation) => emptyMats(formation).length === 0;
export const isInjective = (formation: Formation) => sharedMats(formation).length === 0;
export const isBijective = (formation: Formation) => unplaced(formation).length === 0 && isSurjective(formation) && isInjective(formation);

/** Does a complete formation keep the contract? */
export const meets = (contract: Contract, formation: Formation) =>
  match(contract)
    .with("surjektif", () => isSurjective(formation))
    .with("injektif", () => isInjective(formation))
    .with("bijektif", () => isSurjective(formation) && isInjective(formation))
    .exhaustive();

/** Which witnesses the contract cares about (an injective formation may leave mats empty). */
export const caresAbout = (contract: Contract) => ({ isEmptyCase: contract !== "injektif", isShared: contract !== "surjektif" });

export interface Moves {
  readonly kind: RoundKind;
  readonly contract?: Contract;
  readonly gulung: boolean;
  readonly kunci: boolean;
  /** Every mat of the round, rolled ones included. */
  readonly all: string[];
}

/**
 * Can the round be done with the moves allowed? Free dancers: only the sizes
 * matter (more dancers than mats cannot be injective, fewer cannot be
 * surjective), counting rolled mats when they may be unrolled. Tied
 * dancers: rolling the empty mats always yields a surjection onto the
 * range, but no mat ever separates two dancers who share it.
 */
export function possible(moves: Moves, formation: Formation): boolean {
  const { gulung, all, kind, contract, kunci } = moves;
  const n = formation.dancers.length;
  const room = gulung ? all.length : formation.mats.length;
  return match(kind)
    .with("saksi", () => true)
    .with("balik", () => isBijective(formation))
    .with("atur", () =>
      match({ c: contract ?? "bijektif", kunci, gulung })
        .with({ kunci: true, gulung: true, c: "surjektif" }, () => true)
        .with({ kunci: true, gulung: true }, () => isInjective(formation))
        .with({ kunci: true }, ({ c }) => unplaced(formation).length === 0 && meets(c, formation))
        .with({ c: "surjektif" }, () => n >= (gulung ? 1 : formation.mats.length))
        .with({ c: "injektif" }, () => n <= room)
        .with({ c: "bijektif" }, () => (gulung ? n <= room && n >= 1 : n === formation.mats.length))
        .exhaustive()
    )
    .exhaustive();
}

/**
 * Fewest moves (seat or move a dancer, swap, roll or unroll a mat) that keep
 * the contract, for a round that can be done. Unplaced dancers must be
 * seated, every dancer beyond the first on a mat must move to an empty one,
 * and leftover empty mats are filled or rolled; when empty mats run out,
 * rolled ones are unrolled first.
 */
export function fewestMoves(moves: Moves, formation: Formation): number {
  const { kind, contract, kunci, gulung } = moves;
  const u = unplaced(formation).length;
  const e = emptyMats(formation).length;
  const need = u + sumBy(formation.mats, (mat) => Math.max(0, onMat(formation, mat).length - 1));
  if (kind !== "atur") return 0;
  return match({ c: contract ?? "bijektif", kunci })
    .with({ kunci: true, c: "injektif" }, () => 0)
    .with({ kunci: true }, () => (gulung ? e : 0))
    .with({ c: "surjektif" }, () => u + Math.max(0, e - u) + (u > 0 && formation.mats.length === 0 ? 1 : 0))
    .with({ c: "injektif" }, () => need + Math.max(0, need - e))
    .with({ c: "bijektif" }, () => (need <= e ? e : 2 * need - e))
    .exhaustive();
}

/** A mat that proves a flaw: empty (not surjective) or shared (not injective). */
export const isWitness = (formation: Formation, m: string) => includes(emptyMats(formation), m) || includes(sharedMats(formation), m);

/** Flaws of a chant's formation that the marks have not yet shown. */
export function unshown(formation: Formation, marks: string[]) {
  const empty = emptyMats(formation);
  const shared = sharedMats(formation);
  return {
    empty: empty.length > 0 && !some(marks, (mark) => includes(empty, mark)) ? empty : [],
    shared: shared.length > 0 && !some(marks, (mark) => includes(shared, mark)) ? shared : [],
  };
}

export const allShown = (formation: Formation, marks: string[]) => every(unshown(formation, marks), (list) => list.length === 0);

/** Stars from waste: moves beyond par, late bars, and two for every mistake. */
export const starsFor = (extra: number, late: number, mistakes: number): 1 | 2 | 3 =>
  match(extra + late + 2 * mistakes)
    .when((width) => width <= 1, () => 3 as const)
    .when((width) => width <= 4, () => 2 as const)
    .otherwise(() => 1 as const);
