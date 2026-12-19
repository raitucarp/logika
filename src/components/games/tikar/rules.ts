import { difference, every, find, flatMap, includes, isEqual, map, range, some, sortBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { Cell, Cmp, Rule, Spec, ToolKind } from "./types";

/** Pure loom logic: which crossings a rule or a tool covers, inspections and stars. */

export const cellKey = ([i, j]: Cell) => `${i},${j}`;
export const keyCell = (key: string): Cell => {
  const [i, j] = map(key.split(","), Number);
  return [i, j];
};
export const sameCell = (cell: Cell | null, otherCell: Cell | null) => !!cell && !!otherCell && cell[0] === otherCell[0] && cell[1] === otherCell[1];

/** Every crossing of the loom A × A, row by row. */
export const allCells = (n: number): Cell[] => flatMap(range(n), (index) => map(range(n), (step): Cell => [index, step]));

const num = ({ members }: Spec, index: number) => Number(members[index]);

const compare = (v: number, { op, k }: Cmp) =>
  match(op)
    .with("<", () => v < k)
    .with("<=", () => v <= k)
    .with(">", () => v > k)
    .with(">=", () => v >= k)
    .with("=", () => v === k)
    .exhaustive();

const isSubset = ({ sets }: Spec, index: number, j: number) => every(sets?.[index] ?? [], (m) => includes(sets?.[j] ?? [], m));

/** Does x R y hold, for x = members[i] (row) and y = members[j] (column)? */
export const holds = (spec: Spec, rule: Rule, [i, j]: Cell): boolean =>
  match(rule)
    .with({ rel: P.string }, ({ rel }) =>
      match(rel)
        .with("lt", () => i < j)
        .with("gt", () => i > j)
        .with("eq", () => i === j)
        .with("le", () => i <= j)
        .with("ge", () => i >= j)
        .with("ne", () => i !== j)
        .with("all", () => true)
        .with("none", () => false)
        .with("sub", () => isSubset(spec, i, j))
        .exhaustive()
    )
    .with({ pairs: P.array() }, ({ pairs }) => some(pairs, ([a, b]) => a === spec.members[i] && b === spec.members[j]))
    .with({ x: P.nonNullable }, ({ x }) => compare(num(spec, i), x))
    .with({ y: P.nonNullable }, ({ y }) => compare(num(spec, j), y))
    .with({ xy: P.nonNullable }, ({ xy }) => compare(num(spec, i) * num(spec, j), xy))
    .with({ sum: P.nonNullable }, ({ sum }) => compare(num(spec, i) + num(spec, j), sum))
    .with({ or: P.array() }, ({ or }) => some(or, (rule) => holds(spec, rule, [i, j])))
    .with({ and: P.array() }, ({ and }) => every(and, (rule) => holds(spec, rule, [i, j])))
    .exhaustive();

/** The relation as a set of crossings (keys), i.e. R ⊆ A². */
export const cellsOf = (spec: Spec, rule: Rule) => map(
  allCells(spec.members.length).filter((cell) => holds(spec, rule, cell)),
  cellKey
);

/** Crossings a tool dyes; `at` is the crossing clicked (needed for dot, row and column). */
export const toolCells = (kind: ToolKind, n: number, at: Cell | null): Cell[] =>
  allCells(n).filter(([i, j]) =>
    match(kind)
      .with("dot", () => sameCell([i, j], at))
      .with("row", () => !!at && i === at[0])
      .with("col", () => !!at && j === at[1])
      .with("id", () => i === j)
      .with("lt", () => i < j)
      .with("gt", () => i > j)
      .with("all", () => true)
      .exhaustive()
  );

/** Stamps that cover the whole loom without a target crossing. */
export const isPattern = (kind: ToolKind) => includes(["id", "lt", "gt", "all"], kind);

/** Order crossings the way an inspector walks the mat: row by row, then column. */
const inOrder = (keys: string[]) => sortBy(keys, (key) => keyCell(key)[0] * 100 + keyCell(key)[1]);

/** What a delivered mat gets wrong: dyed crossings outside R, and crossings of R left plain. */
export const inspect = (dyed: string[], wanted: string[]) => ({
  extra: inOrder(difference(dyed, wanted)),
  missing: inOrder(difference(wanted, dyed)),
});

export const sameRelation = (a: string[], b: string[]) => isEqual(sortBy(a), sortBy(b));

/** First crossing where two relations disagree (for explaining a wrong reading of a mat). */
export const firstDifference = (spec: Spec, rule: Rule, otherRule: Rule) =>
  find(allCells(spec.members.length), (cell) => holds(spec, rule, cell) !== holds(spec, otherRule, cell)) ?? null;

/** Three stars: no failed inspection within par time; two: at most one failure; else one. */
export const starsFor = (failed: number, elapsed: number, par: number): 1 | 2 | 3 =>
  match({ failed, isFast: elapsed <= par })
    .with({ failed: 0, isFast: true }, () => 3 as const)
    .when(({ failed: f }) => f <= 1, () => 2 as const)
    .otherwise(() => 1 as const);
