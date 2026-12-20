import { constant, filter, find, flatMap, groupBy, map, max, range, size, sortBy, take, values } from "lodash-es";
import { match } from "ts-pattern";
import type { PairingDrawer, PairingNames, PairingRuleKind } from "@/data/schema/pairing-lab";
import { fill } from "./inverse-math-text";

interface DrawerGroup {
  code: number;
  first: number;
  second: number;
}

interface CreateClashWithFirstInput {
  first: number;
  second: number;
  code: number;
}

/** The d-th triangular number 0 + 1 + … + d = (d + 1)d / 2: the code of drawer ⟨0, d⟩ at the head of aisle d. */
export const triangle = (aisle: number) => ((aisle + 1) * aisle) / 2;

/** Cantor's zig-zag code g(n, m) = (n + m + 1)(n + m)/2 + n. */
export const zigzag = ({ first, second }: PairingDrawer) => triangle(first + second) + first;

const whenTriangleBelowCode = (x: number) => x + 1;
const whenTriangleAboveCode = (x: number) => x - 1;
const otherwiseExactAisle = (x: number) => x;

/** The aisle (short diagonal) of a code: the largest d with T(d) ≤ c. */
export const aisleOf = (code: number) => {
  const aisle = Math.floor((Math.sqrt(8 * code + 1) - 1) / 2);
  const isTriangleBelowCode = (x: number) => triangle(x + 1) <= code;
  const isTriangleAboveCode = (x: number) => triangle(x) > code;
  return match(aisle)
    .when(isTriangleBelowCode, whenTriangleBelowCode)
    .when(isTriangleAboveCode, whenTriangleAboveCode)
    .otherwise(otherwiseExactAisle);
};

/** Reads a code back into its drawer: d = aisle, n = c − T(d), m = d − n. */
export const decode = (code: number): PairingDrawer => {
  const denominator = aisleOf(code);
  const numerator = code - triangle(denominator);
  return { first: numerator, second: denominator - numerator };
};

/** Every step of reading a code back, for the readouts. */
export const decodeSteps = (code: number) => {
  const aisle = aisleOf(code);
  const headCode = triangle(aisle);
  const first = code - headCode;
  return { aisle, triangleNumber: headCode, next: triangle(aisle + 1), first, second: aisle - first };
};

/** The triangular numbers T(0), …, T(count − 1). */
export const ladder = (count: number) => map(range(count), triangle);

/** The three numbers of encoding a drawer, and the sum 0 + 1 + … + d written out. */
export const encodeSteps = (drawer: PairingDrawer) => {
  const aisle = drawer.first + drawer.second;
  const sum = aisle === 0 ? "0" : map(range(aisle + 1), String).join(" + ");
  return { aisle, sum, triangleNumber: triangle(aisle), code: zigzag(drawer) };
};

/** How a named drawer's herb is mentioned after it (empty for drawers without a name). */
export const herbOf = ({ herbs, herbTemplate }: PairingNames, { first, second }: PairingDrawer) => {
  const herb = find(herbs, { first, second });
  return herb ? fill(herbTemplate, { name: herb.name }) : "";
};

/** A code of the inner compartment k of drawer ⟨n, m⟩: g(g(n, m), k), which encodes ℕ³. */
export const tripleCode = (drawer: PairingDrawer, compartment: number) =>
  zigzag({ first: zigzag(drawer), second: compartment });

/** Each drawer of a rows × cols cabinet, row by row. */
export const drawersOf = (rows: number, columns: number): PairingDrawer[] => {
  const createDrawer = (row: number) => {
    const createDrawerAtColumn = (index: number) => ({ first: row, second: index });
    return map(range(columns), createDrawerAtColumn);
  };
  return flatMap(range(rows), createDrawer);
};

/** The code a candidate rule gives a drawer. */
export const codeBy = (kind: PairingRuleKind, { first, second }: PairingDrawer) => {
  const whenZigzag = () => zigzag({ first, second });
  return match(kind)
    .with("sum", constant(first + second))
    .with("product", constant(first * second))
    .with("decimal", constant(10 * first + second))
    .with("primePowers", constant(2 ** first * 3 ** second))
    .with("zigzag", whenZigzag)
    .exhaustive();
};

/** How far the tester looks for unused numbers, and how many it lists. */
const GAP_SCAN = 500;
const GAP_LIST = 6;

export const keyOf = ({ first, second }: PairingDrawer) => `${first}:${second}`;

/** Two drawers that share one code (each later drawer of a shared code paired with the first). */
export interface PairingClash {
  readonly firstDrawer: PairingDrawer;
  readonly secondDrawer: PairingDrawer;
  readonly code: number;
}

const isSizeAboveOne = (drawerGroup: DrawerGroup[]) => size(drawerGroup) > 1;
const createClash = (drawerGroup: DrawerGroup[]) => {
  const createClashWithFirst = ({ first, second, code }: CreateClashWithFirstInput) => ({
    firstDrawer: { first: drawerGroup[0].first, second: drawerGroup[0].second },
    secondDrawer: { first, second },
    code,
  });
  return map(drawerGroup.slice(1), createClashWithFirst);
};
const listDrawerKeys = (drawerGroup: DrawerGroup[]) => map(drawerGroup, keyOf);

/** What a rule does on a cabinet: the codes, the drawers sharing a code, and the numbers no drawer takes. */
export const testRule = (kind: PairingRuleKind, rows: number, columns: number) => {
  const drawers = drawersOf(rows, columns);
  const attachCode = (drawer: PairingDrawer) => ({ ...drawer, code: codeBy(kind, drawer) });
  const coded = map(drawers, attachCode);
  const shared = filter(values(groupBy(coded, "code")), isSizeAboveOne);
  const clashes: PairingClash[] = sortBy(flatMap(shared, createClash), "code");
  const top = max(map(coded, "code")) ?? 0;
  const used = new Set(map(coded, "code"));
  const isUnusedCode = (index: number) => !used.has(index);
  const firstGaps = take(filter(range(Math.min(top, GAP_SCAN) + 1), isUnusedCode), GAP_LIST);
  return {
    coded,
    clashes,
    crowded: new Set(flatMap(shared, listDrawerKeys)),
    top,
    gapCount: top + 1 - used.size,
    firstGaps,
  };
};
