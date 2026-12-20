import type { ArithmetizationFraction } from "@/data/schema/arithmetic-reflections-lab";

export interface WhenNaturalKeyInput {
  natural: number;
}

export interface WhenIntegerKeyInput {
  integer: number;
}

export interface WhenRationalKeyInput {
  numerator: number;
  denominator: number;
}

export interface WhenRealKeyInput {
  id: string;
}

export interface WhenNumberKeyInput {
  number: ArithmetizationNumber;
}

export interface WhenPairKeyInput {
  firstNumber: ArithmetizationNumber;
  secondNumber: ArithmetizationNumber;
}

export interface WhenSetKeyInput {
  members: ArithmetizationNode[];
}

export interface WhenRealChildrenInput {
  samples: ArithmetizationFraction[];
}

/**
 * The numbers of the chapter as nested sets, down to the natural numbers (taken as given, not as sets).
 * An integer is a class of pairs of naturals, a rational a class of pairs of integers, a real a set of rationals
 * (a cut, given by its rule and a few sample members, each containing 0_ℚ); a pair is the set its definition
 * gives: the ordinary {{a}, {a, b}}, the mirrored ‖a, b‖ = {{b}, {a, b}}, or Wiener's {{{a}, ∅}, {{b}}}.
 */
export type ArithmetizationNumber =
  | { kind: "natural"; natural: number }
  | { kind: "integer"; integer: number }
  | { kind: "rational"; numerator: number; denominator: number }
  | { kind: "real"; id: string; nameTex: string; ruleTex: string; samples: ArithmetizationFraction[] };

export type ArithmetizationNode =
  | { kind: "num"; number: ArithmetizationNumber }
  | { kind: "pair"; firstNumber: ArithmetizationNumber; secondNumber: ArithmetizationNumber }
  | { kind: "set"; members: ArithmetizationNode[] };

/** The members of a node: a few samples of an infinite set (`hasMore`), or every member of a finite one. */
export interface ArithmetizationChildren {
  readonly items: ArithmetizationNode[];
  readonly hasMore: boolean;
}
