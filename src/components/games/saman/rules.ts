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
  dancers: string[];
  /** Unrolled mats: the codomain. */
  mats: string[];
  assign: Assign;
}

export const formationOf = (dancers: string[], mats: string[], rolled: string[], assign: Assign): Formation => ({
  dancers,
  mats: difference(mats, rolled),
  assign,
});

/** Dancers whose sashes end on mat m (its preimage). */
export const onMat = (f: Formation, m: string) => filter(f.dancers, (d) => f.assign[d] === m);
/** Dancers not yet on an unrolled mat (f is not yet a function into the mats). */
export const unplaced = (f: Formation) => filter(f.dancers, (d) => !includes(f.mats, f.assign[d]));
/** Witnesses that f is not surjective: mats nobody lands on. */
export const emptyMats = (f: Formation) => filter(f.mats, (m) => onMat(f, m).length === 0);
/** Witnesses that f is not injective: mats two or more dancers share. */
export const sharedMats = (f: Formation) => filter(f.mats, (m) => onMat(f, m).length >= 2);

export const isSurjective = (f: Formation) => emptyMats(f).length === 0;
export const isInjective = (f: Formation) => sharedMats(f).length === 0;
export const isBijective = (f: Formation) => unplaced(f).length === 0 && isSurjective(f) && isInjective(f);

/** Does a complete formation keep the contract? */
export const meets = (c: Contract, f: Formation) =>
  match(c)
    .with("surjektif", () => isSurjective(f))
    .with("injektif", () => isInjective(f))
    .with("bijektif", () => isSurjective(f) && isInjective(f))
    .exhaustive();

/** Which witnesses the contract cares about (an injective formation may leave mats empty). */
export const caresAbout = (c: Contract) => ({ empty: c !== "injektif", shared: c !== "surjektif" });

export interface Moves {
  kind: RoundKind;
  contract?: Contract;
  gulung: boolean;
  kunci: boolean;
  /** Every mat of the round, rolled ones included. */
  all: string[];
}

/**
 * Can the round be done with the moves allowed? Free dancers: only the sizes
 * matter (more dancers than mats cannot be injective, fewer cannot be
 * surjective), counting rolled mats when they may be unrolled. Tied
 * dancers: rolling the empty mats always yields a surjection onto the
 * range, but no mat ever separates two dancers who share it.
 */
export function possible(m: Moves, f: Formation): boolean {
  const n = f.dancers.length;
  const room = m.gulung ? m.all.length : f.mats.length;
  return match(m.kind)
    .with("saksi", () => true)
    .with("balik", () => isBijective(f))
    .with("atur", () =>
      match({ c: m.contract ?? "bijektif", kunci: m.kunci, gulung: m.gulung })
        .with({ kunci: true, gulung: true, c: "surjektif" }, () => true)
        .with({ kunci: true, gulung: true }, () => isInjective(f))
        .with({ kunci: true }, ({ c }) => unplaced(f).length === 0 && meets(c, f))
        .with({ c: "surjektif" }, () => n >= (m.gulung ? 1 : f.mats.length))
        .with({ c: "injektif" }, () => n <= room)
        .with({ c: "bijektif" }, () => (m.gulung ? n <= room && n >= 1 : n === f.mats.length))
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
export function fewestMoves(m: Moves, f: Formation): number {
  const u = unplaced(f).length;
  const e = emptyMats(f).length;
  const need = u + sumBy(f.mats, (mat) => Math.max(0, onMat(f, mat).length - 1));
  if (m.kind !== "atur") return 0;
  return match({ c: m.contract ?? "bijektif", kunci: m.kunci })
    .with({ kunci: true, c: "injektif" }, () => 0)
    .with({ kunci: true }, () => (m.gulung ? e : 0))
    .with({ c: "surjektif" }, () => u + Math.max(0, e - u) + (u > 0 && f.mats.length === 0 ? 1 : 0))
    .with({ c: "injektif" }, () => need + Math.max(0, need - e))
    .with({ c: "bijektif" }, () => (need <= e ? e : 2 * need - e))
    .exhaustive();
}

/** A mat that proves a flaw: empty (not surjective) or shared (not injective). */
export const isWitness = (f: Formation, m: string) => includes(emptyMats(f), m) || includes(sharedMats(f), m);

/** Flaws of a chant's formation that the marks have not yet shown. */
export function unshown(f: Formation, marks: string[]) {
  const empty = emptyMats(f);
  const shared = sharedMats(f);
  return {
    empty: empty.length > 0 && !some(marks, (m) => includes(empty, m)) ? empty : [],
    shared: shared.length > 0 && !some(marks, (m) => includes(shared, m)) ? shared : [],
  };
}

export const allShown = (f: Formation, marks: string[]) => every(unshown(f, marks), (list) => list.length === 0);

/** Stars from waste: moves beyond par, late bars, and two for every mistake. */
export const starsFor = (extra: number, late: number, mistakes: number): 1 | 2 | 3 =>
  match(extra + late + 2 * mistakes)
    .when((w) => w <= 1, () => 3 as const)
    .when((w) => w <= 4, () => 2 as const)
    .otherwise(() => 1 as const);
