import { map, range } from "lodash-es";
import type { CutZoom } from "@/data/schema/cuts-lab";
import { frac, fracText, markText, mul, type Frac } from "./cut-frac";
import { approxReal, cmpQ, isRational, rat, type Real } from "./cut-real";
import { between } from "./cut-set";

/** The notches k/d in view, k = from … to, and which of them carry a label. */
export interface GaugeWindow {
  readonly d: number;
  readonly from: number;
  readonly to: number;
  readonly labels: string[];
}

/** The highest k with k/d below the level (the top submerged notch at this spacing), found exactly. */
export function topUnder(level: Real, d: number): number {
  const k = Math.floor(approxReal(level) * d);
  const isBelow = (j: number) => cmpQ(frac(j, d), level) < 0;
  if (isBelow(k + 1)) return k + 1;
  return isBelow(k) ? k : k - 1;
}

const notchText = (k: number, { reduce, d }: CutZoom) => (reduce ? fracText(frac(k, d)) : markText(k, d));

/** The notches of a zoom: the whole base of the post at the widest zoom, else `notches` of them round the water line. */
export function gaugeWindow(z: CutZoom, isWide: boolean, base: { readonly lo: number; readonly hi: number }, level: Real): GaugeWindow {
  const top = topUnder(level, z.d);
  const from = isWide ? base.lo * z.d : top - Math.floor(z.notches / 2) + 1;
  const to = isWide ? base.hi * z.d : from + z.notches - 1;
  return { d: z.d, from, to, labels: map(range(from, to + 1), (k) => (k % z.labelEvery === 0 ? notchText(k, z) : "")) };
}

/** Every notch's own text (for the tags and the readout), labelled or not. */
export const notchTexts = ({ from, to }: GaugeWindow, z: CutZoom) => map(range(from, to + 1), (k) => notchText(k, z));

/** Where the level stands in notch units from the bottom of the window (may lie outside 0 … to − from). */
export const levelIndex = ({ d, from }: GaugeWindow, level: Real) => approxReal(level) * d - from;

/** A fraction strictly between the notch k/d and the level: proof that k/d is not the highest submerged mark. */
export const aboveNotch = (k: number, d: number, level: Real) => between(rat(frac(k, d)), level);

/**
 * When the level is √n itself, the square that decides a mark: q² against n (rel is "<" or ">").
 * Null for any other level.
 */
export function squareCheck(q: Frac, level: Real): { qq: Frac; n: number; rel: string } | null {
  if (isRational(level) || level.a.p !== 0 || level.b.p !== 1 || level.b.q !== 1 || q.p < 0) return null;
  const qq = mul(q, q);
  return { qq, n: level.n, rel: qq.p < level.n * qq.q ? "<" : ">" };
}
