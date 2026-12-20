import { constant, flatMap, identity, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FieldLawId } from "@/data/schema/ordered-fields-lab";
import { bySearch, isSameFraction, type Fraction } from "./field-math";
import { type FieldStructure } from "./field-systems";
import type { FieldCase, FieldStatus } from "./field-law-types";

/** A law for all members: its arity and, for one case, both sides and whether the case passes. */
export interface Universal {
  readonly arity: 1 | 2 | 3;
  readonly side: (
    structure: FieldStructure,
    firstFraction: Fraction,
    secondFraction: Fraction,
    thirdFraction: Fraction
  ) => { leftSide: Fraction; rightSide: Fraction; isOk: boolean };
}

export const same = (leftSide: Fraction, rightSide: Fraction) => ({
  leftSide,
  rightSide,
  isOk: isSameFraction(leftSide, rightSide),
});

/** The window in search order, so that the first witness found is a small one. */
export const searchOrder = ({ window }: FieldStructure) => bySearch(window, identity);

/** Every tuple of the window of the given arity (unused places repeat the first member). */
export function tuples(structure: FieldStructure, arity: number): Fraction[][] {
  const orderedMembers = searchOrder(structure);
  const grow = (accumulator: Fraction[][]) => {
    const extendByEveryMember = (tuple: Fraction[]) => {
      const appendMember = (x: Fraction) => [...tuple, x];
      return map(orderedMembers, appendMember);
    };
    return flatMap(accumulator, extendByEveryMember);
  };
  const createSingle = (x: Fraction) => [x];
  const singles = map(orderedMembers, createSingle);
  const whenTwo = () => grow(singles);
  const otherwiseFull = () => grow(grow(singles));
  const full = match(arity).with(1, constant(singles)).with(2, whenTwo).otherwise(otherwiseFull);
  const createTuple = (tuple: Fraction[]) => [tuple[0], tuple[1] ?? tuple[0], tuple[2] ?? tuple[0]];
  return map(full, createTuple);
}

/** Passing every case of the window is a proof only when the window is the whole system. */
export const passOf = ({ isFinite }: FieldStructure): FieldStatus => (isFinite ? "proved" : "window");

export const verdictOf = (structure: FieldStructure, witness: FieldCase | null): FieldStatus =>
  witness ? "fail" : passOf(structure);

export const base = (law: FieldLawId, checked: number) => ({
  law,
  checked,
  witness: null,
  partners: [],
  element: null,
});
