import { every, filter, join, map, range, sortBy, sum, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { FnbCase, FnbCondition, FnbFormula, FnbRule } from "@/data/schema/function-basics-lab";
import { statusOf, type ArgStatus } from "./fnb-function-math";

/** Value of a formula x + t₁ + t₂ + … at x. */
export const evalFormula = ({ terms }: FnbFormula, x: number) => x + sum(terms);

const termTex = (t: number) => (t < 0 ? `- ${Math.abs(t)}` : `+ ${t}`);

/** The worked line for one input, e.g. `g(5) = 5 + 2 - 1 = 6`. */
export const formulaWorkTex = (formula: FnbFormula, x: number) =>
  `${formula.letter}(${x}) = ${x} ${join(map(formula.terms, termTex), " ")} = ${evalFormula(formula, x)}`;

/** The inputs 0, 1, …, max that the probe tries. */
export const probeInputs = (max: number) => range(0, Math.max(0, max) + 1);

/** Inputs on which every formula gives the same value. */
export const agreeingInputs = (formulas: FnbFormula[], xs: number[]) =>
  filter(xs, (x) => uniq(map(formulas, (f) => evalFormula(f, x))).length <= 1);

/** The values a formula reaches from the inputs tried (sorted, no repeats). */
export const reachedValues = (formula: FnbFormula, xs: number[]) => sortBy(uniq(map(xs, (x) => evalFormula(formula, x))));

export const meetsCondition = (c: FnbCondition, x: number) =>
  match(c)
    .with({ kind: "even" }, () => x % 2 === 0)
    .with({ kind: "odd" }, () => x % 2 === 1)
    .with({ kind: "atLeast" }, ({ n }) => x >= n)
    .with({ kind: "below" }, ({ n }) => x < n)
    .exhaustive();

export const applyRule = (r: FnbRule, x: number) =>
  match(r)
    .with({ kind: "half" }, () => x / 2)
    .with({ kind: "halfUp" }, () => (x + 1) / 2)
    .with({ kind: "plus" }, ({ n }) => x + n)
    .exhaustive();

export interface CaseOutcome {
  readonly x: number;
  /** Indices of the cases the input falls into. */
  readonly hits: number[];
  /** The value each hit case gives, in the same order. */
  readonly values: number[];
  readonly status: ArgStatus;
}

/** Which cases an input falls into: a definition by cases needs exactly one for every input. */
export function caseOutcome(cases: FnbCase[], x: number): CaseOutcome {
  const hits = filter(range(cases.length), (i) => every(cases[i].when, (c) => meetsCondition(c, x)));
  return { x, hits, values: map(hits, (i) => applyRule(cases[i].rule, x)), status: statusOf(hits.length) };
}

/** Inputs among 0…max that fall into no case or into several. */
export const troubleInputs = (cases: FnbCase[], xs: number[]) =>
  filter(map(xs, (x) => caseOutcome(cases, x)), ({ status }) => status !== "one");
