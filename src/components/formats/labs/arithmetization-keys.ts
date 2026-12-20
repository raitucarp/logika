import { join, map, sortBy, uniq, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import type { ArithmetizationFraction, ArithmetizationPairDefinition } from "@/data/schema/arithmetic-reflections-lab";
import type {
  ArithmetizationNode,
  ArithmetizationNumber,
  WhenIntegerKeyInput,
  WhenNaturalKeyInput,
  WhenNumberKeyInput,
  WhenPairKeyInput,
  WhenRationalKeyInput,
  WhenRealKeyInput,
  WhenSetKeyInput,
} from "./arithmetization-set-types";

const greatestCommonDivisor = (first: number, second: number): number =>
  second === 0 ? Math.abs(first) : greatestCommonDivisor(second, first % second);

/** p/q in lowest terms with q > 0. */
export const lowest = (numerator: number, denominator: number): ArithmetizationFraction => {
  const divisor = greatestCommonDivisor(numerator, denominator) || 1;
  const signFactor = denominator < 0 ? -1 : 1;
  return { numerator: (signFactor * numerator) / divisor + 0, denominator: (signFactor * denominator) / divisor };
};

export const number = (number: ArithmetizationNumber): ArithmetizationNode => ({ kind: "num", number });

/**
 * The rational the mirrored pairs build as p/q, named the way the ordinary pairs name that same set: since
 * ‖x, y‖ = ⟨y, x⟩, the mirrored integer v is the ordinary −v, and the mirrored p/q (p ≠ 0) is the ordinary q/p.
 */
export const mirroredRational = (numerator: number, denominator: number) =>
  numerator === 0 ? null : lowest(denominator, numerator);

const whenNaturalKey = ({ natural }: WhenNaturalKeyInput) => `n${natural}`;

/**
 * Canonical name of a number under a pair definition, the same for two numbers exactly when they are the same set.
 * Mirrored classes are named as the ordinary classes they coincide with; Wiener's never coincide with either.
 */
const numberKey = (number: ArithmetizationNumber, definition: ArithmetizationPairDefinition): string => {
  const whenIntegerKey = ({ integer }: WhenIntegerKeyInput) =>
    definition === "wiener" ? `zw${integer}` : `z${definition === "swapped" ? -integer + 0 : integer}`;
  const whenRationalKey = ({ numerator, denominator }: WhenRationalKeyInput) => {
    const mirrored = mirroredRational(numerator, denominator);
    if (definition === "swapped") return mirrored ? `q${mirrored.numerator}/${mirrored.denominator}` : "qs0";
    return `q${definition === "wiener" ? "w" : ""}${numerator}/${denominator}`;
  };
  const whenRealKey = ({ id }: WhenRealKeyInput) => `r${definition}${id}`;
  return match(number)
    .with({ kind: "natural" }, whenNaturalKey)
    .with({ kind: "integer" }, whenIntegerKey)
    .with({ kind: "rational" }, whenRationalKey)
    .with({ kind: "real" }, whenRealKey)
    .exhaustive();
};

/** The members of ⟨a, b⟩ under each definition. Equal members collapse (extensionality): ⟨0, 0⟩ = {{0}}. */
export function encodePair(
  definition: ArithmetizationPairDefinition,
  firstNumber: ArithmetizationNumber,
  secondNumber: ArithmetizationNumber
): ArithmetizationNode[] {
  const whenKuratowski = () => [
    plainSet([number(firstNumber)], definition),
    plainSet([number(firstNumber), number(secondNumber)], definition),
  ];
  const whenSwapped = () => [
    plainSet([number(secondNumber)], definition),
    plainSet([number(firstNumber), number(secondNumber)], definition),
  ];
  const whenWiener = () => [
    plainSet([plainSet([number(firstNumber)], definition), plainSet([], definition)], definition),
    plainSet([plainSet([number(secondNumber)], definition)], definition),
  ];
  const raw = match(definition)
    .with("kuratowski", whenKuratowski)
    .with("swapped", whenSwapped)
    .with("wiener", whenWiener)
    .exhaustive();
  const readEncodedKey = (node: ArithmetizationNode) => nodeKey(node, definition);
  return uniqBy(raw, readEncodedKey);
}

/** A finite set of nodes with repeats removed, kept in the order written. */
export const plainSet = (
  members: ArithmetizationNode[],
  definition: ArithmetizationPairDefinition
): ArithmetizationNode => {
  const readMemberKey = (member: ArithmetizationNode) => nodeKey(member, definition);
  return { kind: "set", members: uniqBy(members, readMemberKey) };
};

/** A key that two nodes share exactly when they are the same set (or the same natural number). */
export function nodeKey(node: ArithmetizationNode, definition: ArithmetizationPairDefinition): string {
  const whenNumberKey = ({ number }: WhenNumberKeyInput) => numberKey(number, definition);
  const whenPairKey = ({ firstNumber, secondNumber }: WhenPairKeyInput) =>
    setKey(encodePair(definition, firstNumber, secondNumber), definition);
  const whenSetKey = ({ members }: WhenSetKeyInput) => setKey(members, definition);
  return match(node)
    .with({ kind: "num" }, whenNumberKey)
    .with({ kind: "pair" }, whenPairKey)
    .with({ kind: "set" }, whenSetKey)
    .exhaustive();
}

const setKey = (members: ArithmetizationNode[], definition: ArithmetizationPairDefinition) => {
  const readMemberKey = (member: ArithmetizationNode) => nodeKey(member, definition);
  return `{${join(sortBy(uniq(map(members, readMemberKey))), ",")}}`;
};
