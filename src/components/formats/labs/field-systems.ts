import { filter, find, map, range } from "lodash-es";
import type { FieldSystemId } from "@/data/schema/ordered-fields-lab";
import {
  addFractions,
  isSameFraction,
  fraction,
  integer,
  invertFraction,
  isLessOrEqual,
  residueOf,
  multiplyFractions,
  negateFraction,
  type Fraction,
} from "./field-math";

/**
 * A number system as Indah inspects it: a window of members, its + and ×, its order ≤, its 0 and 1 (null when
 * the system has none), and exact partner rules for the two inverse laws (null: no partner anywhere in the system).
 */
export interface FieldStructure {
  readonly id: FieldSystemId;
  /** Members shown and searched, in increasing order. */
  readonly window: Fraction[];
  /** True when the window is the whole system, so checking every case is already a proof. */
  readonly isFinite: boolean;
  readonly add: (firstFraction: Fraction, secondFraction: Fraction) => Fraction;
  readonly multiply: (firstFraction: Fraction, secondFraction: Fraction) => Fraction;
  readonly isLessOrEqual: (firstFraction: Fraction, secondFraction: Fraction) => boolean;
  readonly zero: Fraction | null;
  readonly one: Fraction | null;
  readonly negate: (fraction: Fraction) => Fraction | null;
  readonly invert: (fraction: Fraction) => Fraction | null;
  /** Every non-empty subset with an upper bound has a least upper bound (settled by argument, see the JSON). */
  readonly isComplete: boolean;
  /** For clock arithmetic: how many hours the clock has. */
  readonly modulus?: number;
}

const ints = (low: number, high: number, step = 1) => map(range(low, high + 1, step), integer);
const RATIONAL_WINDOW = [
  fraction(-2),
  fraction(-3, 2),
  fraction(-1),
  fraction(-1, 2),
  fraction(-1, 3),
  fraction(0),
  fraction(1, 3),
  fraction(1, 2),
  fraction(1),
  fraction(3, 2),
  fraction(2),
];

/** The ordinary +, ×, ≤ of fractions, with additive inverse −a. */
const ordinary = {
  add: addFractions,
  multiply: multiplyFractions,
  isLessOrEqual,
  zero: integer(0),
  negate: negateFraction,
  isComplete: true,
};

type OperationFunction = (x: Fraction, y: Fraction) => Fraction;

/** Clock arithmetic with m hours: +, × taken modulo m, ordered as the clock face is numbered, 0 < 1 < … < m − 1. */
function clock(id: FieldSystemId, modulus: number): FieldStructure {
  const window = ints(0, modulus - 1);
  const wrap = (number: number) => integer(residueOf(number, modulus));
  const partner = (fraction: Fraction, operation: OperationFunction, target: Fraction) => {
    const isSameFractionOperation = (otherFraction: Fraction) =>
      isSameFraction(operation(fraction, otherFraction), target);
    return find(window, isSameFractionOperation) ?? null;
  };
  const add = ({ numerator }: Fraction, fraction: Fraction) => wrap(numerator + fraction.numerator);
  const multiply = ({ numerator }: Fraction, fraction: Fraction) => wrap(numerator * fraction.numerator);
  return {
    id,
    window,
    isFinite: true,
    add,
    multiply,
    isLessOrEqual: ({ numerator }, fraction) => numerator <= fraction.numerator,
    zero: integer(0),
    one: integer(1),
    negate: (fraction) => partner(fraction, add, integer(0)),
    invert: (fraction) => partner(fraction, multiply, integer(1)),
    isComplete: true,
    modulus,
  };
}

/** The six systems on Indah's board: ℕ, ℤ, ℚ, the even integers, and the extra clocks of five and six hours. */
export const SYSTEMS: Record<FieldSystemId, FieldStructure> = {
  /** ℕ: only 0 has an additive partner (a + b ≥ a), only 1 a multiplicative one. */
  nat: {
    ...ordinary,
    id: "nat",
    window: ints(0, 6),
    isFinite: false,
    one: integer(1),
    negate: (fraction) => (fraction.numerator === 0 ? fraction : null),
    invert: (fraction) => (fraction.numerator === 1 ? fraction : null),
  },
  /** ℤ: −a always; but a × b = 1 only for a = ±1. */
  int: {
    ...ordinary,
    id: "int",
    window: ints(-3, 3),
    isFinite: false,
    one: integer(1),
    invert: (fraction) => (Math.abs(fraction.numerator) === 1 ? fraction : null),
  },
  /** ℚ: −a and 1/a. */
  rat: {
    ...ordinary,
    id: "rat",
    window: RATIONAL_WINDOW,
    isFinite: false,
    one: integer(1),
    invert: (fraction) => (fraction.numerator === 0 ? null : invertFraction(fraction)),
    isComplete: false,
  },
  /** The even integers: closed under +, ×, with 0 and −a, but 1 is odd, so there is no 1 and nothing to invert to. */
  even: { ...ordinary, id: "even", window: ints(-6, 6, 2), isFinite: false, one: null, invert: () => null },
  mod5: clock("mod5", 5),
  mod6: clock("mod6", 6),
};

/** The window without 0: the members the multiplicative-inverse law speaks about. */
export const nonZero = ({ window, zero }: FieldStructure) => {
  const isNotZeroAndSameFractionFraction = (fraction: Fraction) => !(zero && isSameFraction(fraction, zero));
  return filter(window, isNotZeroAndSameFractionFraction);
};
