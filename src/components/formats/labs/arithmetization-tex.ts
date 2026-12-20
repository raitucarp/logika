import { compact, constant, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { ArithmetizationPairDefinition, ArithmetizationTex } from "@/data/schema/arithmetic-reflections-lab";
import { fill } from "./inverse-math-text";
import { childrenOf, integerNumber, representativeSlots } from "./arithmetization-sets";
import { encodePair } from "./arithmetization-keys";
import { type ArithmetizationNode, type ArithmetizationNumber } from "./arithmetization-set-types";

interface WhenNaturalInput {
  natural: number;
}

interface WhenIntegerNameInput {
  integer: number;
}

interface WhenRationalNameInput {
  denominator: number;
  numerator: number;
}

interface WhenRealNameInput {
  nameTex: string;
}

interface WhenNumberTextInput {
  number: ArithmetizationNumber;
}

interface WhenPairTextInput {
  firstNumber: ArithmetizationNumber;
  secondNumber: ArithmetizationNumber;
}

interface WhenSetInput {
  members: ArithmetizationNode[];
}

interface WhenRationalClassInput {
  numerator: number;
  denominator: number;
}

interface WhenRealRuleInput {
  ruleTex: string;
}

/** A signed number with a TeX minus sign. */
const signedTex = (integer: number) => (integer < 0 ? `-${-integer}` : String(integer));

const whenNatural = ({ natural }: WhenNaturalInput) => String(natural);
const whenRealName = ({ nameTex }: WhenRealNameInput) => nameTex;

/** A number by its name: 7, −2_ℤ, 3_ℚ, ½ as \tfrac{1}{2}, √2. */
export const numberTex = (number: ArithmetizationNumber, { integerName, rationalName }: ArithmetizationTex): string => {
  const whenIntegerName = ({ integer }: WhenIntegerNameInput) => fill(integerName, { n: signedTex(integer) });
  const whenRationalName = ({ denominator, numerator }: WhenRationalNameInput) =>
    denominator === 1
      ? fill(rationalName, { n: signedTex(numerator) })
      : `${numerator < 0 ? "-" : ""}\\tfrac{${Math.abs(numerator)}}{${denominator}}`;
  return match(number)
    .with({ kind: "natural" }, whenNatural)
    .with({ kind: "integer" }, whenIntegerName)
    .with({ kind: "rational" }, whenRationalName)
    .with({ kind: "real" }, whenRealName)
    .exhaustive();
};

/** A pair in its definition's own brackets: ⟨a, b⟩, or ‖a, b‖ for the mirrored pairs. */
const pairTex = (first: string, second: string, definition: ArithmetizationPairDefinition) =>
  definition === "swapped" ? `\\lVert ${first}, ${second} \\rVert` : `\\langle ${first}, ${second} \\rangle`;

/** A node written out: numbers by name, pairs in brackets, finite sets member by member (∅ for the empty set). */
export function nodeTex(
  node: ArithmetizationNode,
  tex: ArithmetizationTex,
  definition: ArithmetizationPairDefinition = "kuratowski"
): string {
  const whenNumberText = ({ number }: WhenNumberTextInput) => numberTex(number, tex);
  const whenPairText = ({ firstNumber, secondNumber }: WhenPairTextInput) =>
    pairTex(numberTex(firstNumber, tex), numberTex(secondNumber, tex), definition);
  const whenSet = ({ members }: WhenSetInput) => {
    const writeMemberText = (member: ArithmetizationNode) => nodeTex(member, tex, definition);
    return members.length === 0 ? "\\varnothing" : `\\{ ${join(map(members, writeMemberText), ", ")} \\}`;
  };
  return match(node)
    .with({ kind: "num" }, whenNumberText)
    .with({ kind: "pair" }, whenPairText)
    .with({ kind: "set" }, whenSet)
    .exhaustive();
}

const whenRealRule = ({ ruleTex }: WhenRealRuleInput) => ruleTex;

/** What a node is by definition: a class, a cut's rule, or the set a pair's definition makes. */
function definitionTex(
  node: ArithmetizationNode,
  definition: ArithmetizationPairDefinition,
  tex: ArithmetizationTex
): string | null {
  const whenNumberDefinition = ({ number }: WhenNumberTextInput) => {
    const whenIntegerClass = ({ integer }: WhenIntegerNameInput) =>
      fill(tex.integerClass, representativeSlots(integer));
    const whenRationalClass = ({ numerator, denominator }: WhenRationalClassInput) =>
      fill(tex.rationalClass, {
        a: numberTex(integerNumber(numerator), tex),
        b: numberTex(integerNumber(denominator), tex),
      });
    return match(number)
      .with({ kind: "natural" }, constant(null))
      .with({ kind: "integer" }, whenIntegerClass)
      .with({ kind: "rational" }, whenRationalClass)
      .with({ kind: "real" }, whenRealRule)
      .exhaustive();
  };
  const whenPairDefinition = ({ firstNumber, secondNumber }: WhenPairTextInput) =>
    nodeTex({ kind: "set", members: encodePair(definition, firstNumber, secondNumber) }, tex, definition);
  return match(node)
    .with({ kind: "num" }, whenNumberDefinition)
    .with({ kind: "pair" }, whenPairDefinition)
    .with({ kind: "set" }, constant(null))
    .exhaustive();
}

/** The members as a list, `\{ m₁, m₂, m₃, \dots \}` for an infinite set; null when the definition already lists them. */
function membersTex(
  node: ArithmetizationNode,
  definition: ArithmetizationPairDefinition,
  tex: ArithmetizationTex
): string | null {
  if (node.kind !== "num") return null;
  const kids = childrenOf(node, definition);
  if (kids.items.length === 0) return null;
  const writeItemText = (item: ArithmetizationNode) => nodeTex(item, tex, definition);
  return `\\{ ${join(map(kids.items, writeItemText), ", ")}${kids.hasMore ? ", \\dots" : ""} \\}`;
}

/** One layer's whole line: name = definition = members, e.g. −2_ℤ = [0, 2]_∼ = {⟨0, 2⟩, ⟨1, 3⟩, ⟨2, 4⟩, …}. */
export const layerTex = (
  node: ArithmetizationNode,
  definition: ArithmetizationPairDefinition,
  tex: ArithmetizationTex
) =>
  join(
    compact([nodeTex(node, tex, definition), definitionTex(node, definition, tex), membersTex(node, definition, tex)]),
    " = "
  );
