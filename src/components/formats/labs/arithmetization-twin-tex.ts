import { constant, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IntegerSlip } from "@/data/schema/integers-lab";
import type {
  ArithmetizationPairDefinition,
  ArithmetizationTex,
  ArithmetizationTwinOperation,
} from "@/data/schema/arithmetic-reflections-lab";
import { fill } from "./inverse-math-text";
import { childrenOf, integerNumber, representativeSlots, naturalNumber } from "./arithmetization-sets";
import { encodePair, number } from "./arithmetization-keys";
import { type ArithmetizationNode } from "./arithmetization-set-types";
import { layerTex, nodeTex } from "./arithmetization-tex";
import { tau, type ArithmetizationBonResult, type ArithmetizationSigned } from "./arithmetization-twin-math";
import type { ArithmetizationAddCase } from "./arithmetization-twin-math";

interface WhenOperationAddInput {
  rule: ArithmetizationAddCase | null;
  bon: ArithmetizationSigned;
}

interface WhenBonMultipliedInput {
  bon: ArithmetizationSigned;
}

interface WhenBonComparedInput {
  bon: boolean;
}

interface WhenPairAndNaturalAndNaturalInput {
  firstNumber: { kind: "natural"; natural: number };
  secondNumber: { kind: "natural"; natural: number };
}

const signature = ({ sign, magnitude }: ArithmetizationSigned) => `\\langle ${sign}, ${magnitude} \\rangle`;
const lessOrEqual = (isOk: boolean) => (isOk ? "\\leq" : "\\nleq");
const classTex = (template: string, { masuk, keluar }: IntegerSlip) => fill(template, { a: masuk, b: keluar });

/** A class builder's working through one representative each (Ulu's rules; Ilir's read word for word alike). */
export function classWorkTex(
  template: string,
  operation: ArithmetizationTwinOperation,
  x: IntegerSlip,
  y: IntegerSlip,
  out: IntegerSlip | boolean
): string {
  const leftSide = (symmetric: string) => `${classTex(template, x)} ${symmetric} ${classTex(template, y)}`;
  const isLessOrEqual = out === true;
  const answerTex = typeof out === "boolean" ? "" : classTex(template, out);
  const whenAdd = () =>
    `${leftSide("+")} = ${fill(template, { a: `${x.masuk} + ${y.masuk}`, b: `${x.keluar} + ${y.keluar}` })} = ${answerTex}`;
  const whenMultiplied = () => {
    const first = `${x.masuk} \\cdot ${y.masuk} + ${x.keluar} \\cdot ${y.keluar}`;
    const second = `${x.masuk} \\cdot ${y.keluar} + ${x.keluar} \\cdot ${y.masuk}`;
    return `${leftSide("\\times")} = ${fill(template, { a: first, b: second })} = ${answerTex}`;
  };
  const whenCompared = () =>
    `${leftSide(lessOrEqual(isLessOrEqual))} \\iff ${x.masuk} + ${y.keluar} ${lessOrEqual(isLessOrEqual)} ${x.keluar} + ${y.masuk}`;
  return match(operation).with("add", whenAdd).with("mul", whenMultiplied).with("leq", whenCompared).exhaustive();
}

/** Mang Dullah's working on signed naturals, by cases. */
export function bonWorkTex(
  x: ArithmetizationSigned,
  y: ArithmetizationSigned,
  result: ArithmetizationBonResult
): string {
  const leftSide = (symmetric: string) => `${signature(x)} ${symmetric} ${signature(y)}`;
  const whenOperationAdd = ({ rule, bon }: WhenOperationAddInput) => {
    const big = x.magnitude >= y.magnitude ? x : y;
    const small = x.magnitude >= y.magnitude ? y : x;
    const mid =
      rule === "same"
        ? `\\langle ${x.sign}, ${x.magnitude} + ${y.magnitude} \\rangle`
        : `\\langle ${big.sign}, ${big.magnitude} - ${small.magnitude} \\rangle`;
    return `${leftSide("+")} = ${mid} = ${signature(bon)}`;
  };
  const whenBonMultiplied = ({ bon }: WhenBonMultipliedInput) =>
    `${leftSide("\\times")} = \\langle ${x.sign === y.sign ? 0 : 1}, ${x.magnitude} \\cdot ${y.magnitude} \\rangle = ${signature(bon)}`;
  const whenBonCompared = ({ bon }: WhenBonComparedInput) => leftSide(lessOrEqual(bon));
  return match(result)
    .with({ operation: "add" }, whenOperationAdd)
    .with({ operation: "mul" }, whenBonMultiplied)
    .with({ operation: "leq" }, whenBonCompared)
    .exhaustive();
}

/** τ carries Ulu's answer to the book: τ([a, b]) = ⟨s, n⟩ (null for ≤, whose answer is yes or no). */
export const tauBonTex = ({ integerClass }: ArithmetizationTex, { operation, ulu, bon }: ArithmetizationBonResult) =>
  operation === "leq"
    ? null
    : `\\tau\\big(${classTex(integerClass, ulu)}\\big) = ${signature(tau(ulu))} = ${signature(bon)}`;

const setOf = (definition: ArithmetizationPairDefinition, first: number, second: number): ArithmetizationNode => ({
  kind: "set",
  members: encodePair(definition, naturalNumber(first), naturalNumber(second)),
});

/** τ on one member of Ulu's answer: ⟨a, b⟩ = {{a}, {a, b}} ↦ ‖a, b‖ = {{b}, {a, b}}, a member of Ilir's answer. */
export const tauMirrorTex = (tex: ArithmetizationTex, { masuk, keluar }: IntegerSlip) =>
  `\\langle ${masuk}, ${keluar} \\rangle = ${nodeTex(setOf("kuratowski", masuk, keluar), tex)} \\;\\mapsto\\; \\lVert ${masuk}, ${keluar} \\rVert = ${nodeTex(setOf("swapped", masuk, keluar), tex)}`;

/** The integer v as a set: its class, then its first members written out as sets under `def`. */
export function classSetTex(
  tex: ArithmetizationTex,
  template: string,
  definition: ArithmetizationPairDefinition,
  integer: number
) {
  const createMember = (node: ArithmetizationNode) => {
    const whenPairAndNaturalAndNatural = ({ firstNumber, secondNumber }: WhenPairAndNaturalAndNaturalInput) =>
      nodeTex(setOf(definition, firstNumber.natural, secondNumber.natural), tex);
    return match(node)
      .with(
        { kind: "pair", firstNumber: { kind: "natural" }, secondNumber: { kind: "natural" } },
        whenPairAndNaturalAndNatural
      )
      .otherwise(constant(""));
  };
  const members = map(childrenOf(number(integerNumber(integer)), definition).items, createMember);
  return `${fill(template, representativeSlots(integer))} = \\{ ${join(members, ", ")}, \\dots \\}`;
}

/** Ulu's integer v (an infinite class) and the book's ⟨s, n⟩ = {{s}, {s, n}} (a pair with at most two members). */
export const bonSetsTex = (tex: ArithmetizationTex, integer: number, { sign, magnitude }: ArithmetizationSigned) => ({
  ulu: layerTex(number(integerNumber(integer)), "kuratowski", tex),
  bon: layerTex(
    { kind: "pair", firstNumber: naturalNumber(sign), secondNumber: naturalNumber(magnitude) },
    "kuratowski",
    tex
  ),
});
