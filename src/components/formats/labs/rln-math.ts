import { reduce, replace, toPairs } from "lodash-es";

/** A floor of side m with two panels of side n laid in opposite corners. */
export interface Squares {
  readonly m: number;
  readonly n: number;
  /** Side of the overlap, 2n − m, and of each uncovered corner, m − n. */
  readonly p: number;
  readonly q: number;
  readonly mm: number;
  readonly nn2: number;
  readonly pp: number;
  readonly qq2: number;
  /** m² − 2n²; it always equals −(p² − 2q²). */
  readonly gap: number;
  /** The panels fit (n < m) and overlap (2n > m). */
  readonly isFitting: boolean;
  readonly isOverlapping: boolean;
}

/** Everything Tennenbaum's picture shows for the floor m and panels n. */
export function squares(m: number, n: number): Squares {
  const p = 2 * n - m;
  const q = m - n;
  return {
    m, n, p, q,
    mm: m * m,
    nn2: 2 * n * n,
    pp: p * p,
    qq2: 2 * q * q,
    gap: m * m - 2 * n * n,
    isFitting: n < m,
    isOverlapping: n < m && 2 * n > m,
  };
}

/** Tennenbaum's step: the overlap becomes the new floor, an uncovered corner the new panel. */
export const descend = (m: number, n: number) => ({ m: 2 * n - m, n: m - n });

/** One more step is possible when the new floor has panels that still fit and overlap, with q ≥ 1. */
export const canDescend = (m: number, n: number) => squares(m, n).isOverlapping;

/** The whole descent from (m, n): every pair down to the one where it must stop (at most `limit` steps). */
export const descent = (m: number, n: number, limit = 40): { m: number; n: number }[] =>
  canDescend(m, n) && limit > 0 ? [{ m, n }, ...descent(2 * n - m, m - n, limit - 1)] : [{ m, n }];

/** The parity argument for the floor m: odd m cannot have m² = 2n²; even m = 2r forces n² = 2r². */
export const parity = (m: number) => ({ isOdd: m % 2 === 1, r: Math.floor(m / 2), rr2: 2 * Math.floor(m / 2) ** 2 });

/** Fills `{{slot}}` placeholders. */
export const fill = (template: string, slots: Record<string, string | number>) =>
  reduce(toPairs(slots), (acc, [k, v]) => replace(acc, new RegExp(`\\{\\{${k}\\}\\}`, "g"), String(v)), template);

/** A whole number with a true minus sign. */
export const signed = (v: number | bigint) => (v < 0 ? `−${String(-v)}` : String(v));

/** Template slots of a square picture. */
export const squareSlots = (s: Squares) => ({
  m: s.m, n: s.n, p: s.p, q: s.q, mm: s.mm, nn2: s.nn2, pp: s.pp, qq2: s.qq2, gap: signed(s.gap), flip: signed(-s.gap), size: Math.abs(s.gap),
  nn: s.n * s.n, qq: s.q * s.q,
});

/** The largest a with a² < 2d²: the last ruler mark a/d short of the diagonal of a panel of side 1. */
export const floorSqrt2 = (d: number) => {
  const g = Math.floor(d * Math.SQRT2);
  const isShort = (a: number) => a * a < 2 * d * d;
  if (!isShort(g)) return g - 1;
  return isShort(g + 1) ? g + 1 : g;
};

/** Template slots of a ruler marked every 1/d: the marks a/d and b/d = (a + 1)/d either side of the diagonal. */
export const rulerSlots = (d: number) => {
  const a = floorSqrt2(d);
  return { d, a, b: a + 1, aa: a * a, bb: (a + 1) * (a + 1), dd2: 2 * d * d };
};
