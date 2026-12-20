import { constant, every, includes, some, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import type { Contract, RoundKind } from "./types";
import {
  dancersOnRug,
  emptyRugs,
  Formation,
  isBijective,
  isInjective,
  isSurjective,
  sharedRugs,
  unplaced,
} from "./formation";

interface WhenKunciPossibleInput {
  contract: Contract;
}

/** Does a complete formation keep the contract? */
export const meets = (contract: Contract, formation: Formation) => {
  const whenSurjektifMet = () => isSurjective(formation);
  const whenInjektifMet = () => isInjective(formation);
  const whenBijektifMet = () => isSurjective(formation) && isInjective(formation);
  return match(contract)
    .with("surjektif", whenSurjektifMet)
    .with("injektif", whenInjektifMet)
    .with("bijektif", whenBijektifMet)
    .exhaustive();
};

/** Which witnesses the contract cares about (an injective formation may leave mats empty). */
export const caresAbout = (contract: Contract) => ({
  isEmptyCase: contract !== "injektif",
  isShared: contract !== "surjektif",
});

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
  const length = formation.dancers.length;
  const room = gulung ? all.length : formation.rugs.length;
  const whenBalik = () => isBijective(formation);
  const whenAtur = () => {
    const whenKunciAndGulung = () => isInjective(formation);
    const whenKunciPossible = ({ contract }: WhenKunciPossibleInput) =>
      unplaced(formation).length === 0 && meets(contract, formation);
    const whenSurjektifPossible = () => length >= (gulung ? 1 : formation.rugs.length);
    const whenBijektifPossible = () => (gulung ? length <= room && length >= 1 : length === formation.rugs.length);
    return match({ contract: contract ?? "bijektif", kunci, gulung })
      .with({ kunci: true, gulung: true, contract: "surjektif" }, constant(true))
      .with({ kunci: true, gulung: true }, whenKunciAndGulung)
      .with({ kunci: true }, whenKunciPossible)
      .with({ contract: "surjektif" }, whenSurjektifPossible)
      .with({ contract: "injektif" }, constant(length <= room))
      .with({ contract: "bijektif" }, whenBijektifPossible)
      .exhaustive();
  };
  return match(kind).with("saksi", constant(true)).with("balik", whenBalik).with("atur", whenAtur).exhaustive();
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
  const unplacedCount = unplaced(formation).length;
  const emptyCount = emptyRugs(formation).length;
  const countExtraDancers = (rug: string) => Math.max(0, dancersOnRug(formation, rug).length - 1);
  const need = unplacedCount + sumBy(formation.rugs, countExtraDancers);
  if (kind !== "atur") return 0;
  const whenKunciMoves = () => (gulung ? emptyCount : 0);
  const whenSurjektifMoves = () =>
    unplacedCount +
    Math.max(0, emptyCount - unplacedCount) +
    (unplacedCount > 0 && formation.rugs.length === 0 ? 1 : 0);
  const whenInjektifMoves = () => need + Math.max(0, need - emptyCount);
  const whenBijektifMoves = () => (need <= emptyCount ? emptyCount : 2 * need - emptyCount);
  return match({ c: contract ?? "bijektif", kunci })
    .with({ kunci: true, c: "injektif" }, constant(0))
    .with({ kunci: true }, whenKunciMoves)
    .with({ c: "surjektif" }, whenSurjektifMoves)
    .with({ c: "injektif" }, whenInjektifMoves)
    .with({ c: "bijektif" }, whenBijektifMoves)
    .exhaustive();
}

/** A mat that proves a flaw: empty (not surjective) or shared (not injective). */
export const isWitness = (formation: Formation, rug: string) =>
  includes(emptyRugs(formation), rug) || includes(sharedRugs(formation), rug);

/** Flaws of a chant's formation that the marks have not yet shown. */
export function unshown(formation: Formation, marks: string[]) {
  const empty = emptyRugs(formation);
  const shared = sharedRugs(formation);
  const isInEmpty = (mark: string) => includes(empty, mark);
  const isInShared = (mark: string) => includes(shared, mark);
  return {
    empty: empty.length > 0 && !some(marks, isInEmpty) ? empty : [],
    shared: shared.length > 0 && !some(marks, isInShared) ? shared : [],
  };
}

const isEmptyList = (list: string[]) => list.length === 0;

export const allShown = (formation: Formation, marks: string[]) => every(unshown(formation, marks), isEmptyList);

const isWidthBelowOne = (width: number) => width <= 1;
const whenWidthBelowOne = () => 3 as const;
const isWidthBelowFour = (width: number) => width <= 4;
const whenWidthBelowFour = () => 2 as const;
const otherwiseOneStar = () => 1 as const;

/** Stars from waste: moves beyond par, late bars, and two for every mistake. */
export const starsFor = (extra: number, late: number, mistakes: number): 1 | 2 | 3 =>
  match(extra + late + 2 * mistakes)
    .when(isWidthBelowOne, whenWidthBelowOne)
    .when(isWidthBelowFour, whenWidthBelowFour)
    .otherwise(otherwiseOneStar);
