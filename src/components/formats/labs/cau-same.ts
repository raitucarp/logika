import { find, includes, map, range, reduce } from "lodash-es";
import type { CauSeqData } from "@/data/schema/cauchy-lab";
import { ZERO, abs, add, cmp, le, lt, mul, pow10, rat, sub, type Rat } from "./cau-rat";
import { decimalsOf, limitOf, sameLimit, tail, term } from "./cau-seq";
import { firstEll, type CauStatus } from "./cau-window";

export interface CauSameResult {
  readonly status: CauStatus;
  /** Where |(f − g)(n)| ≥ ε, when broken. */
  readonly n: number;
  readonly h: Rat;
  /** The promise: |(f − g)(n)| ≤ bound for all n > ℓ, when it is below ε. */
  readonly bound: Rat | null;
  readonly need: number | null;
  /** Whether f ≎ g: the difference tends to 0 (both hone in on the same place). */
  readonly isSame: boolean;
}

/** (f − g)(n) = f(n) − g(n). */
export const diffAt = (f: CauSeqData, g: CauSeqData, n: number) => sub(term(f, n), term(g, n));

/** Sequences that differ at most at 0 (√2's decimals and the same with another first term). */
const family = ({ kind }: CauSeqData) => (kind === "decimalsShifted" ? "decimals" : kind);
const agreeAfterZero = (f: CauSeqData, g: CauSeqData) => family(f) === family(g) && f.kind !== "constant";
/** √2's decimals from below and from above: for n ≥ 1 they differ by exactly 1/10ⁿ. */
const DECIMALS: string[] = ["decimals", "decimalsAbove"];
const belowAbove = (f: CauSeqData, g: CauSeqData) => family(f) !== family(g) && includes(DECIMALS, family(f)) && includes(DECIMALS, family(g));

/** Kinds whose far terms are cheap to compute (Newton's are not). */
const cheap = ({ kind }: CauSeqData) => kind !== "newton";
const FAR = 120;

/**
 * A bound on |(f − g)(n)| for every n > ℓ when f and g hone in on the same place: |f(n) − L| + |L − g(n)| ≤ t_f(ℓ) +
 * t_g(ℓ); 0 when they agree after the first term; 1/10^{ℓ+1} for √2's decimals from below and from above. Null
 * when they hone in on different places (or nowhere).
 */
export function sameBound(f: CauSeqData, g: CauSeqData, ell: number): Rat | null {
  if (agreeAfterZero(f, g)) return ZERO;
  if (belowAbove(f, g)) return rat(1, pow10(ell + 1));
  if (!sameLimit(limitOf(f), limitOf(g))) return null;
  const tf = tail(f, ell);
  const tg = tail(g, ell);
  return tf && tg ? add(tf, tg) : null;
}

/** √2's decimals from below against a constant q ≥ √2 (q ≥ 0, q² ≥ 2), in either order. */
function constantAbove(f: CauSeqData, g: CauSeqData) {
  const [c, d] = f.kind === "constant" ? [f, g] : [g, f];
  if (c.kind !== "constant" || family(d) !== "decimals") return null;
  const q = term(c, 0);
  return q.n >= 0n && le(rat(2), mul(q, q)) ? q : null;
}

/**
 * Pairs that hone in on different places may still stay within a wide ε: √2's decimals rise from n = 1 on, so
 * against a constant q ≥ √2 the gap q − f(n) is at most q − f(ℓ + 1) beyond ℓ. Some ℓ works exactly when
 * q − ε < √2, that is q − ε < 0 or (q − ε)² < 2.
 */
function apartBound(f: CauSeqData, g: CauSeqData, ell: number): Rat | null {
  const q = constantAbove(f, g);
  return q ? sub(q, decimalsOf(ell + 1)) : null;
}
const apartReachable = (f: CauSeqData, g: CauSeqData, eps: Rat) => {
  const q = constantAbove(f, g);
  const r = q ? sub(q, eps) : null;
  return r !== null && (r.n < 0n || lt(mul(r, r), rat(2)));
};

/** The bound is a promise for ε once it is below ε. */
const keeps = (b: Rat | null, eps: Rat) => b !== null && lt(b, eps);

/** Lab 2's judgement of ℓ for the pair (f, g) and the band ε, looking at n = 0, …, last. */
export function judgeSame(f: CauSeqData, g: CauSeqData, eps: Rat, ell: number, last: number): CauSameResult {
  const isSame = agreeAfterZero(f, g) || sameLimit(limitOf(f), limitOf(g));
  const boundAt = (e: number) => (isSame ? sameBound(f, g, e) : apartBound(f, g, e));
  const need = isSame || apartReachable(f, g, eps) ? firstEll((e) => keeps(boundAt(e), eps)) : null;
  const idx = range(Math.min(ell + 1, last), last + 1);
  const hs = map(idx, (n) => abs(diffAt(f, g, n)));
  const worst = reduce(range(hs.length), (best, i) => (cmp(hs[i], hs[best]) > 0 ? i : best), 0);
  const base = { n: idx[worst], h: hs[worst], bound: null, need, isSame };
  if (le(eps, hs[worst])) return { ...base, status: "broken" };
  const bound = boundAt(ell);
  if (keeps(bound, eps)) return { ...base, status: "inside", bound };
  if (!isSame && cheap(f) && cheap(g)) {
    const far = find(range(last + 1, last + FAR), (n) => le(eps, abs(diffAt(f, g, n))));
    if (far !== undefined) return { ...base, n: far, h: abs(diffAt(f, g, far)), status: "beyond" };
  }
  return { ...base, status: "undecided" };
}
