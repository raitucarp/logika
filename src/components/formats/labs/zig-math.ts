import { get, map, range, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import type { ZigOrderId } from "@/data/schema/zigzag-lab";

/** A salt pan of the endless field: row n, column m, i.e. the pair ⟨n, m⟩. */
export interface Pan {
  readonly n: number;
  readonly m: number;
}

/** Fills `{{key}}` slots of a JSON template. */
export const fillSlots = (template: string, slots: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (whole, key: string) => String(get(slots, key, whole)));

/** The triangular number T(d) = 0 + 1 + … + d: how many pans lie on the diagonals before diagonal d. */
export const triangle = (d: number) => (d * (d + 1)) / 2;

/** Cantor's zig-zag number of pan ⟨n, m⟩: its diagonal d = n + m starts at T(d), and it is the n-th pan down that diagonal. */
export const zigCode = ({ n, m }: Pan) => triangle(n + m) + n;

/** The diagonal that holds tally number k: the largest d with T(d) ≤ k. */
export const diagonalOf = (k: number) => Math.floor((Math.sqrt(8 * k + 1) - 1) / 2);

/** The pan that gets tally number k in the zig-zag: f(k) = ⟨n, m⟩. */
export const zigPan = (k: number): Pan => {
  const d = diagonalOf(k);
  const n = k - triangle(d);
  return { n, m: d - n };
};

/** The pan of square shell s (max(n, m) = s), walked down column s and back along row s. */
const shellPan = (k: number): Pan => {
  const s = Math.floor(Math.sqrt(k));
  const i = k - s * s;
  return i <= s ? { n: i, m: s } : { n: s, m: 2 * s - i };
};

const shellCode = ({ n, m }: Pan) => {
  const s = Math.max(n, m);
  return m === s ? s * s + n : s * s + 2 * s - m;
};

/** The k-th pan (from 0) that a raking order reaches. */
export const panAt = (order: ZigOrderId, k: number): Pan =>
  match(order)
    .with("rows", () => ({ n: 0, m: k }))
    .with("columns", () => ({ n: k, m: 0 }))
    .with("zigzag", () => zigPan(k))
    .with("shells", () => shellPan(k))
    .exhaustive();

/** The tally number a raking order gives pan ⟨n, m⟩, or null when that order never reaches it. */
export const numberIn = (order: ZigOrderId, pan: Pan): number | null =>
  match(order)
    .with("rows", () => (pan.n === 0 ? pan.m : null))
    .with("columns", () => (pan.m === 0 ? pan.n : null))
    .with("zigzag", () => zigCode(pan))
    .with("shells", () => shellCode(pan))
    .exhaustive();

/** The first `count` pans of an order, in the order they get their numbers. */
export const walkOf = (order: ZigOrderId, count: number) => map(range(count), (k) => panAt(order, k));

/** Rows (and columns) an order has touched after `count` steps: the farthest it got in each direction. */
export const reachOf = (order: ZigOrderId, count: number) => {
  const walk = walkOf(order, count);
  return {
    rows: count === 0 ? 0 : Math.max(...map(walk, "n")) + 1,
    columns: count === 0 ? 0 : Math.max(...map(walk, "m")) + 1,
  };
};

/** One diagonal passed on the way to pan ⟨n, m⟩: its index and how many pans it holds. */
export interface DiagonalLeg {
  readonly d: number;
  readonly size: number;
}

/** The diagonals before pan ⟨n, m⟩ (each counted whole), so its number is their total plus n. */
export const legsBefore = ({ n, m }: Pan): DiagonalLeg[] => map(range(n + m), (d) => ({ d, size: d + 1 }));

/** Walking from number k back to its pan: subtract 1, 2, 3, … pans per diagonal while k still has enough. */
export const legsTo = (k: number): DiagonalLeg[] => map(range(diagonalOf(k)), (d) => ({ d, size: d + 1 }));

export const legsTotal = (legs: DiagonalLeg[]) => sumBy(legs, "size");

/** The pans of the source's array: those with n + m ≤ 4, numbered 0 … 14. */
export const SOURCE_DIAGONALS = 5;
export const sourcePans = (diagonals = SOURCE_DIAGONALS) => walkOf("zigzag", triangle(diagonals));

/** A triple ⟨⟨n, m⟩, k⟩: the pair ⟨n, m⟩ labels a row of the big field, k a column. */
export interface Triple {
  readonly pair: Pan;
  readonly k: number;
}

/** Row of the big field that pair ⟨n, m⟩ labels (its own zig-zag number), and the triple's number. */
export const tripleRow = ({ pair }: Triple) => zigCode(pair);
export const tripleCode = (t: Triple) => zigCode({ n: tripleRow(t), m: t.k });

/** Number → triple: undo the zig-zag twice. */
export const tripleOf = (code: number): Triple => {
  const big = zigPan(code);
  return { pair: zigPan(big.n), k: big.m };
};

/** KaTeX/plain of a pan and a triple. */
export const panTex = ({ n, m }: Pan) => `\\langle ${n}, ${m} \\rangle`;
export const tripleTex = ({ pair, k }: Triple) => `\\langle ${panTex(pair)}, ${k} \\rangle`;
export const panText = ({ n, m }: Pan) => `⟨${n}, ${m}⟩`;
