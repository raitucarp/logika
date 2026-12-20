import { map, max, range } from "lodash-es";
import { match } from "ts-pattern";
import type { ArithmetizationFraction, ArithmetizationPairDefinition } from "@/data/schema/arithmetic-reflections-lab";
import type {
  ArithmetizationChildren,
  ArithmetizationNode,
  ArithmetizationNumber,
  WhenIntegerKeyInput,
  WhenNumberKeyInput,
  WhenPairKeyInput,
  WhenRationalKeyInput,
  WhenRealChildrenInput,
  WhenSetKeyInput,
} from "./arithmetization-set-types";
import { encodePair, lowest, number } from "./arithmetization-keys";

export const naturalNumber = (natural: number): ArithmetizationNumber => ({ kind: "natural", natural });
export const integerNumber = (integer: number): ArithmetizationNumber => ({ kind: "integer", integer });
export const rationalNumber = (numerator: number, denominator: number): ArithmetizationNumber => ({
  kind: "rational",
  ...lowest(numerator, denominator),
});
const pair = (firstNumber: ArithmetizationNumber, secondNumber: ArithmetizationNumber): ArithmetizationNode => ({
  kind: "pair",
  firstNumber,
  secondNumber,
});

/** The canonical representative [max(v, 0), max(−v, 0)] of the integer v. */
export const integerRepresentative = (integer: number) => ({
  first: Math.max(integer, 0),
  second: Math.max(-integer, 0),
});

/** The same representative under the names the formula templates use. */
export function representativeSlots(integer: number) {
  const { first, second } = integerRepresentative(integer);
  return { a: first, b: second };
}

const whenNaturalChildren = () => ({ items: [], hasMore: false });
const whenIntegerChildren = ({ integer }: WhenIntegerKeyInput) => {
  const representative = integerRepresentative(integer);
  const createShiftedPair = (index: number) =>
    pair(naturalNumber(representative.first + index), naturalNumber(representative.second + index));
  return { items: map(range(3), createShiftedPair), hasMore: true };
};
const whenRationalChildren = ({ numerator, denominator }: WhenRationalKeyInput) => {
  const createScaledPair = (multiplier: number) =>
    pair(integerNumber(multiplier * numerator), integerNumber(multiplier * denominator));
  return {
    items: map([1, 2, -1], createScaledPair),
    hasMore: true,
  };
};
const whenNumberChildren = ({ number: otherNumber }: WhenNumberKeyInput) => {
  const whenRealChildren = ({ samples }: WhenRealChildrenInput) => {
    const createSampleNumber = ({ numerator, denominator }: ArithmetizationFraction) =>
      number(rationalNumber(numerator, denominator));
    return { items: map(samples, createSampleNumber), hasMore: true };
  };
  return match(otherNumber)
    .with({ kind: "natural" }, whenNaturalChildren)
    .with({ kind: "integer" }, whenIntegerChildren)
    .with({ kind: "rational" }, whenRationalChildren)
    .with({ kind: "real" }, whenRealChildren)
    .exhaustive();
};
const whenSetChildren = ({ members }: WhenSetKeyInput) => ({ items: members, hasMore: false });

/** Members of a node: an integer's first pairs ⟨a + k, b + k⟩, a rational's ⟨p, q⟩, ⟨2p, 2q⟩, ⟨−p, −q⟩, a cut's samples. */
export function childrenOf(
  node: ArithmetizationNode,
  definition: ArithmetizationPairDefinition
): ArithmetizationChildren {
  const whenPairChildren = ({ firstNumber, secondNumber }: WhenPairKeyInput) => ({
    items: encodePair(definition, firstNumber, secondNumber),
    hasMore: false,
  });
  return match(node)
    .with({ kind: "num" }, whenNumberChildren)
    .with({ kind: "pair" }, whenPairChildren)
    .with({ kind: "set" }, whenSetChildren)
    .exhaustive();
}

/** How many braces stand between a node and the natural numbers (a natural: 0; ∅ and {7}: 1). */
export function depthOf(node: ArithmetizationNode, definition: ArithmetizationPairDefinition): number {
  if (node.kind === "num" && node.number.kind === "natural") return 0;
  const readDepth = (item: ArithmetizationNode) => depthOf(item, definition);
  return 1 + (max(map(childrenOf(node, definition).items, readDepth)) ?? 0);
}

const whenNumberKind = ({ number }: WhenNumberKeyInput) => number.kind;
const whenPairKind = () => "pair" as const;
const whenSetKind = ({ members }: WhenSetKeyInput) => (members.length === 0 ? ("empty" as const) : ("set" as const));

/** The kind of object a node is, for its layer's caption. */
export const kindOf = (node: ArithmetizationNode) =>
  match(node)
    .with({ kind: "num" }, whenNumberKind)
    .with({ kind: "pair" }, whenPairKind)
    .with({ kind: "set" }, whenSetKind)
    .exhaustive();

/** The path of first members from a node down to the bottom (a natural number or ∅). */
export const firstPath = (node: ArithmetizationNode, definition: ArithmetizationPairDefinition): number[] =>
  childrenOf(node, definition).items.length === 0
    ? []
    : [0, ...firstPath(childrenOf(node, definition).items[0], definition)];

/** The layers along a path of member indices (an index past the end stops the walk). */
export function walk(
  root: ArithmetizationNode,
  path: number[],
  definition: ArithmetizationPairDefinition
): ArithmetizationNode[] {
  const step = (accumulator: ArithmetizationNode[], index: number, depth: number): ArithmetizationNode[] => {
    const next = accumulator.length === depth + 1 ? childrenOf(accumulator[depth], definition).items[index] : undefined;
    return next ? [...accumulator, next] : accumulator;
  };
  return path.reduce(step, [root]);
}
