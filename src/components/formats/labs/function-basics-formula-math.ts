import { constant, every, filter, join, map, range, sortBy, sum, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type {
  FunctionBasicsCase,
  FunctionBasicsCondition,
  FunctionBasicsFormula,
  FunctionBasicsRule,
} from "@/data/schema/function-basics-lab";
import { statusOf, type ArgumentStatus } from "./function-basics-function-math";

interface WhenAtLeastInput {
  threshold: number;
}

interface WhenPlusInput {
  addend: number;
}

/** Value of a formula x + t₁ + t₂ + … at x. */
export const evaluateFormula = ({ terms }: FunctionBasicsFormula, x: number) => x + sum(terms);

const termTex = (term: number) => (term < 0 ? `- ${Math.abs(term)}` : `+ ${term}`);

/** The worked line for one input, e.g. `g(5) = 5 + 2 - 1 = 6`. */
export const formulaWorkTex = (formula: FunctionBasicsFormula, x: number) =>
  `${formula.letter}(${x}) = ${x} ${join(map(formula.terms, termTex), " ")} = ${evaluateFormula(formula, x)}`;

/** The inputs 0, 1, …, max that the probe tries. */
export const probeInputs = (max: number) => range(0, Math.max(0, max) + 1);

/** Inputs on which every formula gives the same value. */
export const agreeingInputs = (formulas: FunctionBasicsFormula[], xValues: number[]) => {
  const isLengthBelowOne = (x: number) => {
    const evaluateAtInput = (formula: FunctionBasicsFormula) => evaluateFormula(formula, x);
    return uniq(map(formulas, evaluateAtInput)).length <= 1;
  };
  return filter(xValues, isLengthBelowOne);
};

/** The values a formula reaches from the inputs tried (sorted, no repeats). */
export const reachedValues = (formula: FunctionBasicsFormula, xValues: number[]) => {
  const createReachedValue = (x: number) => evaluateFormula(formula, x);
  return sortBy(uniq(map(xValues, createReachedValue)));
};

export const meetsCondition = (condition: FunctionBasicsCondition, x: number) => {
  const whenAtLeast = ({ threshold }: WhenAtLeastInput) => x >= threshold;
  const whenBelow = ({ threshold }: WhenAtLeastInput) => x < threshold;
  return match(condition)
    .with({ kind: "even" }, constant(x % 2 === 0))
    .with({ kind: "odd" }, constant(x % 2 === 1))
    .with({ kind: "atLeast" }, whenAtLeast)
    .with({ kind: "below" }, whenBelow)
    .exhaustive();
};

export const applyRule = (rule: FunctionBasicsRule, x: number) => {
  const whenPlus = ({ addend }: WhenPlusInput) => x + addend;
  return match(rule)
    .with({ kind: "half" }, constant(x / 2))
    .with({ kind: "halfUp" }, constant((x + 1) / 2))
    .with({ kind: "plus" }, whenPlus)
    .exhaustive();
};

export interface CaseOutcome {
  readonly x: number;
  /** Indices of the cases the input falls into. */
  readonly hits: number[];
  /** The value each hit case gives, in the same order. */
  readonly values: number[];
  readonly status: ArgumentStatus;
}

/** Which cases an input falls into: a definition by cases needs exactly one for every input. */
export function caseOutcome(cases: FunctionBasicsCase[], x: number): CaseOutcome {
  const coversInput = (index: number) => {
    const isConditionMet = (condition: FunctionBasicsCondition) => meetsCondition(condition, x);
    return every(cases[index].when, isConditionMet);
  };
  const hits = filter(range(cases.length), coversInput);
  const createValue = (hit: number) => applyRule(cases[hit].rule, x);
  return { x, hits, values: map(hits, createValue), status: statusOf(hits.length) };
}

const isNotOne = ({ status }: CaseOutcome) => status !== "one";

/** Inputs among 0…max that fall into no case or into several. */
export const troubleInputs = (cases: FunctionBasicsCase[], xValues: number[]) => {
  const createTroubleInput = (x: number) => caseOutcome(cases, x);
  return filter(map(xValues, createTroubleInput), isNotOne);
};
