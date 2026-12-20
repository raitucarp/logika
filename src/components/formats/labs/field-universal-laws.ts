import { find, size } from "lodash-es";
import type { FieldLawId } from "@/data/schema/ordered-fields-lab";
import { isSameFraction, type Fraction } from "./field-math";
import { type FieldStructure } from "./field-systems";
import type { FieldCheck } from "./field-law-types";
import { base, same, tuples, Universal, verdictOf } from "./field-law-search";

export const UNIVERSAL: Partial<Record<FieldLawId, Universal>> = {
  assocAdd: {
    arity: 3,
    side: (structure, firstFraction, secondFraction, thirdFraction) =>
      same(
        structure.add(firstFraction, structure.add(secondFraction, thirdFraction)),
        structure.add(structure.add(firstFraction, secondFraction), thirdFraction)
      ),
  },
  assocMul: {
    arity: 3,
    side: (structure, firstFraction, secondFraction, thirdFraction) =>
      same(
        structure.multiply(structure.multiply(firstFraction, secondFraction), thirdFraction),
        structure.multiply(firstFraction, structure.multiply(secondFraction, thirdFraction))
      ),
  },
  commAdd: {
    arity: 2,
    side: (structure, firstFraction, secondFraction) =>
      same(structure.add(firstFraction, secondFraction), structure.add(secondFraction, firstFraction)),
  },
  commMul: {
    arity: 2,
    side: (structure, firstFraction, secondFraction) =>
      same(structure.multiply(firstFraction, secondFraction), structure.multiply(secondFraction, firstFraction)),
  },
  distrib: {
    arity: 3,
    side: (structure, firstFraction, secondFraction, thirdFraction) =>
      same(
        structure.multiply(firstFraction, structure.add(secondFraction, thirdFraction)),
        structure.add(
          structure.multiply(firstFraction, secondFraction),
          structure.multiply(firstFraction, thirdFraction)
        )
      ),
  },
  /** ≤ is a total order: reflexive, connected, antisymmetric and transitive, all checked on one triple. */
  total: {
    arity: 3,
    side: (structure, firstFraction, secondFraction, thirdFraction) => ({
      leftSide: firstFraction,
      rightSide: secondFraction,
      isOk:
        structure.isLessOrEqual(firstFraction, firstFraction) &&
        (structure.isLessOrEqual(firstFraction, secondFraction) ||
          structure.isLessOrEqual(secondFraction, firstFraction)) &&
        (!(
          structure.isLessOrEqual(firstFraction, secondFraction) &&
          structure.isLessOrEqual(secondFraction, firstFraction)
        ) ||
          isSameFraction(firstFraction, secondFraction)) &&
        (!(
          structure.isLessOrEqual(firstFraction, secondFraction) &&
          structure.isLessOrEqual(secondFraction, thirdFraction)
        ) ||
          structure.isLessOrEqual(firstFraction, thirdFraction)),
    }),
  },
  ordAdd: {
    arity: 3,
    side: (structure, firstFraction, secondFraction, thirdFraction) => {
      const leftSide = structure.add(firstFraction, thirdFraction);
      const rightSide = structure.add(secondFraction, thirdFraction);
      return {
        leftSide,
        rightSide,
        isOk: !structure.isLessOrEqual(firstFraction, secondFraction) || structure.isLessOrEqual(leftSide, rightSide),
      };
    },
  },
  ordMul: {
    arity: 3,
    side: (structure, firstFraction, secondFraction, thirdFraction) => {
      const leftSide = structure.multiply(firstFraction, thirdFraction);
      const rightSide = structure.multiply(secondFraction, thirdFraction);
      return {
        leftSide,
        rightSide,
        isOk:
          !(
            structure.isLessOrEqual(firstFraction, secondFraction) &&
            structure.zero !== null &&
            structure.isLessOrEqual(structure.zero, thirdFraction)
          ) || structure.isLessOrEqual(leftSide, rightSide),
      };
    },
  },
};

export function universal(structure: FieldStructure, law: FieldLawId, otherUniversal: Universal): FieldCheck {
  const all = tuples(structure, otherUniversal.arity);
  const isNotOk = ([firstFraction, secondFraction, thirdFraction]: Fraction[]) =>
    !otherUniversal.side(structure, firstFraction, secondFraction, thirdFraction).isOk;
  const bad = find(all, isNotOk);
  const witness = bad
    ? {
        firstFraction: bad[0],
        secondFraction: bad[1],
        thirdFraction: bad[2],
        ...otherUniversal.side(structure, bad[0], bad[1], bad[2]),
      }
    : null;
  return { ...base(law, size(all)), status: verdictOf(structure, witness), witness };
}
