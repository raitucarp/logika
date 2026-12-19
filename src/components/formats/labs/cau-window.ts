import { map, range, reduce } from "lodash-es";
import type { CauSeqData } from "@/data/schema/cauchy-lab";
import { abs, cmp, le, rat, sub, type Rat } from "./cau-rat";
import { harmonicOf, promised, term } from "./cau-seq";

/** inside: the band holds forever · broken: two terms in view break it · beyond: two terms past the view break it · undecided. */
export type CauStatus = "inside" | "broken" | "beyond" | "undecided";

export interface CauWindowResult {
  readonly status: CauStatus;
  /** The two indices that break the band (m < n), when broken. */
  readonly m: number;
  readonly n: number;
  readonly diff: Rat;
  /** max − min of the terms beyond ℓ in view. */
  readonly spread: Rat;
  /** The promise B with |f(m) − f(n)| < B beyond ℓ, when it is at most ε. */
  readonly bound: Rat | null;
  /** The least ℓ whose promise is at most ε (null: no ℓ ever works). */
  readonly need: number | null;
}

/** Index of the largest and of the smallest value from `from` on (the first one on ties). */
function extremes(values: Rat[], from: number) {
  const idx = range(from, values.length);
  const top = reduce(idx, (best, i) => (cmp(values[i], values[best]) > 0 ? i : best), from);
  const bottom = reduce(idx, (best, i) => (cmp(values[i], values[best]) < 0 ? i : best), from);
  return { top, bottom };
}

/** The first ℓ ≥ 0 for which `isEnough(ℓ)` holds, assuming it keeps holding once it does (search up to `cap`). */
export function firstEll(isEnough: (ell: number) => boolean, cap = 1 << 22): number | null {
  if (isEnough(0)) return 0;
  const climb = (hi: number): number | null => {
    if (hi > cap) return null;
    return isEnough(hi) ? hi : climb(hi * 2);
  };
  const hi = climb(1);
  if (hi === null) return null;
  const narrow = (lo: number, top: number): number => {
    if (top - lo <= 1) return top;
    const middle = Math.floor((lo + top) / 2);
    return isEnough(middle) ? narrow(lo, middle) : narrow(middle, top);
  };
  return narrow(hi / 2, hi);
}

/**
 * The partial sums 1 + 1/2 + … + 1/(n + 1) are not Cauchy: with n = ℓ + 1 and m + 1 = 2ʲ(n + 1), the terms
 * 1/(n + 2), …, 1/(m + 1) come in j blocks, each of k terms that are each at least 1/(2k), so
 * f(m) − f(n) ≥ j/2. Taking j/2 ≥ ε defeats ℓ.
 */
export function harmonicWitness(ell: number, eps: Rat) {
  const j = Math.max(1, Number((2n * eps.n + eps.d - 1n) / eps.d));
  const n = ell + 1;
  const m = 2 ** j * (n + 1) - 1;
  return { m, n, diff: sub(harmonicOf(m), harmonicOf(n)) };
}

/** Lab 1's judgement of ℓ for the sequence s and the band ε, looking at the terms f(0), …, f(last). */
export function judgeWindow(s: CauSeqData, eps: Rat, ell: number, last: number): CauWindowResult {
  const values = map(range(0, last + 1), (n) => term(s, n));
  const { top, bottom } = extremes(values, Math.min(ell + 1, last));
  const spread = sub(values[top], values[bottom]);
  const need = firstEll((e) => promised(s, e, eps) !== null);
  const base = { m: Math.min(top, bottom), n: Math.max(top, bottom), diff: spread, spread, bound: null, need };
  if (le(eps, spread)) return { ...base, status: "broken" };
  const bound = promised(s, ell, eps);
  if (bound !== null) return { ...base, status: "inside", bound };
  if (s.kind === "harmonic") {
    const w = harmonicWitness(ell, eps);
    return { ...base, m: w.n, n: w.m, diff: w.diff, status: "beyond" };
  }
  return { ...base, status: "undecided" };
}

/** |f(m) − f(n)| for the readout. */
export const gapOf = (s: CauSeqData, m: number, n: number) => abs(sub(term(s, m), term(s, n)));

/** The ε of a JSON fraction. */
export const epsOf = (f: { readonly p: number; readonly q: number }) => rat(f.p, f.q);
