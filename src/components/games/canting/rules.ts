import {
  constant,
  difference,
  every,
  filter,
  find,
  findIndex,
  flatMap,
  includes,
  isEqual,
  map,
  some,
  sortBy,
  uniq,
} from "lodash-es";
import { match } from "ts-pattern";
import type { ClueSpecification, PairSpecification } from "./types";
import { countIn, Dots } from "./dots";

interface WhenValueInput {
  column: string;
  row: string;
}

interface WhenImageInput {
  columns: string[];
  rows: string[];
}

interface WhenRangeInput {
  rows: string[];
}

interface WhenRestrictInput {
  pairs: PairSpecification[];
}

export type Status = "ok" | "open" | "bad";

/** An image clue f[C] = Y while painting: broken once a filled column of C leaves Y. */
function imageStatus(dots: Dots, columns: string[], rows: string[]): Status {
  const isLengthAboveZero = (column: string) => (dots[column] ?? []).length > 0;
  const filled = filter(columns, isLengthAboveZero);
  const leavesAllowedRows = (column: string) => {
    const isOutsideRows = (row: string) => !includes(rows, row);
    return some(dots[column], isOutsideRows);
  };
  if (some(filled, leavesAllowedRows)) return "bad";
  if (filled.length < columns.length) return "open";
  const readFilledColumn = (column: string) => dots[column];
  return isEqual(sortBy(uniq(flatMap(columns, readFilledColumn))), sortBy(uniq(rows))) ? "ok" : "bad";
}

function valueStatus(dots: Dots, column: string, row: string): Status {
  const rows = dots[column] ?? [];
  if (rows.length === 0) return "open";
  return isEqual(rows, [row]) ? "ok" : "bad";
}

const whenInList = () => "bad" as const;
const isOk = (status: Status) => status === "ok";
const whenAllOk = () => "ok" as const;
const otherwiseOpen = () => "open" as const;

const allOf = (list: Status[]): Status => {
  const isInList = () => includes(list, "bad");
  const areAllOk = () => every(list, isOk);
  return match(list).when(isInList, whenInList).when(areAllOk, whenAllOk).otherwise(otherwiseOpen);
};

export const clueStatus = (clue: ClueSpecification, dots: Dots, columns: string[]): Status => {
  const whenValue = ({ column, row }: WhenValueInput) => valueStatus(dots, column, row);
  const whenImage = ({ columns, rows }: WhenImageInput) => imageStatus(dots, columns, rows);
  const whenRange = ({ rows }: WhenRangeInput) => imageStatus(dots, columns, rows);
  const whenRestrict = ({ pairs }: WhenRestrictInput) => {
    const readPairStatus = ([x, y]: PairSpecification) => valueStatus(dots, x, y);
    return allOf(map(pairs, readPairStatus));
  };
  return match(clue)
    .with({ kind: "value" }, whenValue)
    .with({ kind: "image" }, whenImage)
    .with({ kind: "range" }, whenRange)
    .with({ kind: "restrict" }, whenRestrict)
    .exhaustive();
};

/** A row's number at the edge: reached, still short, or over (short counts as broken once every column is filled). */
export function countStatus(columns: string[], dots: Dots, row: string, want: number): Status {
  const have = countIn(columns, dots, row);
  if (have > want) return "bad";
  if (have === want) return "ok";
  const isLengthAboveZero = (column: string) => (dots[column] ?? []).length > 0;
  return every(columns, isLengthAboveZero) ? "bad" : "open";
}

/** Why a dyed cloth fails: an empty column, a row count, or a clue (first one found). */
export type Verdict =
  | { readonly kind: "ok" }
  | { readonly kind: "empty"; readonly columns: string[] }
  | { readonly kind: "count"; readonly row: string; readonly want: number; readonly have: number }
  | { readonly kind: "clue"; readonly index: number };

export function judge(
  columns: string[],
  rows: string[],
  dots: Dots,
  counts: Record<string, number>,
  clues: ClueSpecification[]
): Verdict {
  const isLengthOfZero = (column: string) => (dots[column] ?? []).length === 0;
  const empty = filter(columns, isLengthOfZero);
  if (empty.length) return { kind: "empty", columns: empty };
  const hasWrongCount = (row: string) => row in counts && countIn(columns, dots, row) !== counts[row];
  const row = find(rows, hasWrongCount);
  if (row !== undefined) return { kind: "count", row, want: counts[row], have: countIn(columns, dots, row) };
  const isNotOk = (clue: ClueSpecification) => clueStatus(clue, dots, columns) !== "ok";
  const index = findIndex(clues, isNotOk);
  return index >= 0 ? { kind: "clue", index } : { kind: "ok" };
}

/** Rows the player marked against f[C]: missing rows and extra rows. */
export const imageDifference = (marked: string[], want: string[]) => ({
  miss: difference(want, marked),
  extra: difference(marked, want),
});

/** Three stars up to `limits[0]` faults, two up to `limits[1]`, else one. */
export const starsFor = (faults: number, limits: [number, number] = [0, 2]): 1 | 2 | 3 => {
  const isWithinThreeStars = () => faults <= limits[0];
  const isWithinTwoStars = () => faults <= limits[1];
  return match(faults)
    .returnType<1 | 2 | 3>()
    .when(isWithinThreeStars, constant(3))
    .when(isWithinTwoStars, constant(2))
    .otherwise(constant(1));
};
