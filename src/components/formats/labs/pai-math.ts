import { filter, find, flatMap, groupBy, map, max, range, size, sortBy, take, values } from "lodash-es";
import { match } from "ts-pattern";
import type { PaiDrawer, PaiNames, PaiRuleKind } from "@/data/schema/pairing-lab";
import { fill } from "./inv-math";

/** The d-th triangular number 0 + 1 + … + d = (d + 1)d / 2: the code of drawer ⟨0, d⟩ at the head of aisle d. */
export const tri = (d: number) => ((d + 1) * d) / 2;

/** Cantor's zig-zag code g(n, m) = (n + m + 1)(n + m)/2 + n. */
export const zigzag = ({ n, m }: PaiDrawer) => tri(n + m) + n;

/** The aisle (short diagonal) of a code: the largest d with T(d) ≤ c. */
export const aisleOf = (c: number) => {
  const d = Math.floor((Math.sqrt(8 * c + 1) - 1) / 2);
  return match(d)
    .when((x) => tri(x + 1) <= c, (x) => x + 1)
    .when((x) => tri(x) > c, (x) => x - 1)
    .otherwise((x) => x);
};

/** Reads a code back into its drawer: d = aisle, n = c − T(d), m = d − n. */
export const decode = (c: number): PaiDrawer => {
  const d = aisleOf(c);
  const n = c - tri(d);
  return { n, m: d - n };
};

/** Every step of reading a code back, for the readouts. */
export const decodeSteps = (c: number) => {
  const s = aisleOf(c);
  const t = tri(s);
  const n = c - t;
  return { s, t, next: tri(s + 1), n, m: s - n };
};

/** The triangular numbers T(0), …, T(count − 1). */
export const ladder = (count: number) => map(range(count), tri);

/** The three numbers of encoding a drawer, and the sum 0 + 1 + … + d written out. */
export const encodeSteps = (p: PaiDrawer) => {
  const s = p.n + p.m;
  const sum = s === 0 ? "0" : map(range(s + 1), String).join(" + ");
  return { s, sum, t: tri(s), code: zigzag(p) };
};

/** How a named drawer's herb is mentioned after it (empty for drawers without a name). */
export const herbOf = ({ herbs, herbTemplate }: PaiNames, { n, m }: PaiDrawer) => {
  const herb = find(herbs, { n, m });
  return herb ? fill(herbTemplate, { name: herb.name }) : "";
};

/** A code of the inner compartment k of drawer ⟨n, m⟩: g(g(n, m), k), which encodes ℕ³. */
export const tripleCode = (p: PaiDrawer, k: number) => zigzag({ n: zigzag(p), m: k });

/** Each drawer of a rows × cols cabinet, row by row. */
export const drawersOf = (rows: number, cols: number): PaiDrawer[] =>
  flatMap(range(rows), (n) => map(range(cols), (m) => ({ n, m })));

/** The code a candidate rule gives a drawer. */
export const codeBy = (kind: PaiRuleKind, { n, m }: PaiDrawer) =>
  match(kind)
    .with("sum", () => n + m)
    .with("product", () => n * m)
    .with("decimal", () => 10 * n + m)
    .with("primePowers", () => 2 ** n * 3 ** m)
    .with("zigzag", () => zigzag({ n, m }))
    .exhaustive();

/** How far the tester looks for unused numbers, and how many it lists. */
const GAP_SCAN = 500;
const GAP_LIST = 6;

export const keyOf = ({ n, m }: PaiDrawer) => `${n}:${m}`;

/** Two drawers that share one code (each later drawer of a shared code paired with the first). */
export interface PaiClash {
  readonly a: PaiDrawer;
  readonly b: PaiDrawer;
  readonly code: number;
}

/** What a rule does on a cabinet: the codes, the drawers sharing a code, and the numbers no drawer takes. */
export const testRule = (kind: PaiRuleKind, rows: number, cols: number) => {
  const drawers = drawersOf(rows, cols);
  const coded = map(drawers, (p) => ({ ...p, code: codeBy(kind, p) }));
  const shared = filter(values(groupBy(coded, "code")), (g) => size(g) > 1);
  const clashes: PaiClash[] = sortBy(
    flatMap(shared, (g) => map(g.slice(1), ({ n, m, code }) => ({ a: { n: g[0].n, m: g[0].m }, b: { n, m }, code }))),
    "code"
  );
  const top = max(map(coded, "code")) ?? 0;
  const used = new Set(map(coded, "code"));
  const firstGaps = take(filter(range(Math.min(top, GAP_SCAN) + 1), (c) => !used.has(c)), GAP_LIST);
  return { coded, clashes, crowded: new Set(flatMap(shared, (g) => map(g, keyOf))), top, gapCount: top + 1 - used.size, firstGaps };
};
