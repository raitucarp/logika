import { constant, difference, every, find, flatMap, includes, isEqual, map, range, some, sortBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { Cell, Rule, Specification, ToolKind } from "./types";
import type {
  IsFailedCountBelowOneInput,
  WhenAndInput,
  WhenWithOrInput,
  WhenWithPairsInput,
  WhenWithProductInput,
  WhenWithRelationInput,
  WhenWithSumInput,
  WhenWithXInput,
  WhenWithYInput,
} from "./rules-types";
import {
  compare,
  isSubset,
  number,
  otherwiseOneStar,
  whenFailedCountBelowOne,
  whenFailedZeroAndFast,
} from "./rules-helpers";

/** Pure loom logic: which crossings a rule or a tool covers, inspections and stars. */

export const cellKey = ([index, innerIndex]: Cell) => `${index},${innerIndex}`;
export const keyCell = (key: string): Cell => {
  const [index, innerIndex] = map(key.split(","), Number);
  return [index, innerIndex];
};
export const sameCell = (cell: Cell | null, otherCell: Cell | null) =>
  !!cell && !!otherCell && cell[0] === otherCell[0] && cell[1] === otherCell[1];

/** Every crossing of the loom A × A, row by row. */
export const allCells = (memberCount: number): Cell[] => {
  const createAllCell = (index: number) => {
    const createCell = (step: number): Cell => [index, step];
    return map(range(memberCount), createCell);
  };
  return flatMap(range(memberCount), createAllCell);
};

/** Does x R y hold, for x = members[i] (row) and y = members[j] (column)? */
export const holds = (specification: Specification, rule: Rule, [index, innerIndex]: Cell): boolean => {
  const whenWithRelation = ({ relation }: WhenWithRelationInput) => {
    const whenSub = () => isSubset(specification, index, innerIndex);
    return match(relation)
      .with("lt", constant(index < innerIndex))
      .with("gt", constant(index > innerIndex))
      .with("eq", constant(index === innerIndex))
      .with("le", constant(index <= innerIndex))
      .with("ge", constant(index >= innerIndex))
      .with("ne", constant(index !== innerIndex))
      .with("all", constant(true))
      .with("none", constant(false))
      .with("sub", whenSub)
      .exhaustive();
  };
  const whenWithPairs = ({ pairs }: WhenWithPairsInput) => {
    const isPairOfCell = ([first, second]: [string, string]) =>
      first === specification.members[index] && second === specification.members[innerIndex];
    return some(pairs, isPairOfCell);
  };
  const whenWithX = ({ x }: WhenWithXInput) => compare(number(specification, index), x);
  const whenWithY = ({ y }: WhenWithYInput) => compare(number(specification, innerIndex), y);
  const whenWithProduct = ({ product }: WhenWithProductInput) =>
    compare(number(specification, index) * number(specification, innerIndex), product);
  const whenWithSum = ({ sum }: WhenWithSumInput) =>
    compare(number(specification, index) + number(specification, innerIndex), sum);
  const whenWithOr = ({ or }: WhenWithOrInput) => {
    const isRuleHolding = (rule: Rule) => holds(specification, rule, [index, innerIndex]);
    return some(or, isRuleHolding);
  };
  const whenAnd = ({ and }: WhenAndInput) => {
    const isRuleHolding = (rule: Rule) => holds(specification, rule, [index, innerIndex]);
    return every(and, isRuleHolding);
  };
  return match(rule)
    .with({ relation: P.string }, whenWithRelation)
    .with({ pairs: P.array() }, whenWithPairs)
    .with({ x: P.nonNullable }, whenWithX)
    .with({ y: P.nonNullable }, whenWithY)
    .with({ product: P.nonNullable }, whenWithProduct)
    .with({ sum: P.nonNullable }, whenWithSum)
    .with({ or: P.array() }, whenWithOr)
    .with({ and: P.array() }, whenAnd)
    .exhaustive();
};

/** The relation as a set of crossings (keys), i.e. R ⊆ A². */
export const cellsOf = (specification: Specification, rule: Rule) => {
  const isRelatedCell = (cell: Cell) => holds(specification, rule, cell);
  return map(allCells(specification.members.length).filter(isRelatedCell), cellKey);
};

/** Crossings a tool dyes; `at` is the crossing clicked (needed for dot, row and column). */
export const toolCells = (kind: ToolKind, memberCount: number, at: Cell | null): Cell[] => {
  const isDyedByTool = ([index, innerIndex]: Cell) => {
    const whenDot = () => sameCell([index, innerIndex], at);
    const whenRow = () => !!at && index === at[0];
    const whenColumn = () => !!at && innerIndex === at[1];
    return match(kind)
      .with("dot", whenDot)
      .with("row", whenRow)
      .with("col", whenColumn)
      .with("id", constant(index === innerIndex))
      .with("lt", constant(index < innerIndex))
      .with("gt", constant(index > innerIndex))
      .with("all", constant(true))
      .exhaustive();
  };
  return allCells(memberCount).filter(isDyedByTool);
};

/** Stamps that cover the whole loom without a target crossing. */
export const isPattern = (kind: ToolKind) => includes(["id", "lt", "gt", "all"], kind);

const measureWalkOrder = (key: string) => keyCell(key)[0] * 100 + keyCell(key)[1];

/** Order crossings the way an inspector walks the mat: row by row, then column. */
const inOrder = (keys: string[]) => sortBy(keys, measureWalkOrder);

/** What a delivered mat gets wrong: dyed crossings outside R, and crossings of R left plain. */
export const inspect = (dyed: string[], wanted: string[]) => ({
  extra: inOrder(difference(dyed, wanted)),
  missing: inOrder(difference(wanted, dyed)),
});

export const sameRelation = (first: string[], second: string[]) => isEqual(sortBy(first), sortBy(second));

/** First crossing where two relations disagree (for explaining a wrong reading of a mat). */
export const firstDifference = (specification: Specification, rule: Rule, otherRule: Rule) => {
  const isNotHolds = (cell: Cell) => holds(specification, rule, cell) !== holds(specification, otherRule, cell);
  return find(allCells(specification.members.length), isNotHolds) ?? null;
};

/** Three stars: no failed inspection within par time; two: at most one failure; else one. */
export const starsFor = (failed: number, elapsed: number, parent: number): 1 | 2 | 3 => {
  const isFailedCountBelowOne = ({ failed: failedCount }: IsFailedCountBelowOneInput) => failedCount <= 1;
  return match({ failed, isFast: elapsed <= parent })
    .with({ failed: 0, isFast: true }, whenFailedZeroAndFast)
    .when(isFailedCountBelowOne, whenFailedCountBelowOne)
    .otherwise(otherwiseOneStar);
};
