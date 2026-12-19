import { map, padStart, range, reduce } from "lodash-es";

/** An exact fraction with big integers (the √2 ladder's numbers grow about six-fold each rung), d > 0, reduced. */
export interface BigFrac {
  readonly n: bigint;
  readonly d: bigint;
}

const abs = (x: bigint) => (x < BigInt(0) ? -x : x);
const gcdB = (x: bigint, y: bigint): bigint => (y === BigInt(0) ? abs(x) : gcdB(y, x % y));

export function big(n: bigint, d: bigint = BigInt(1)): BigFrac {
  const g = gcdB(n, d) || BigInt(1);
  const s = d < BigInt(0) ? BigInt(-1) : BigInt(1);
  return { n: (s * n) / g, d: (s * d) / g };
}

const B = (v: number) => BigInt(v);
const add = ({ n, d }: BigFrac, y: BigFrac) => big(n * y.d + y.n * d, d * y.d);
const mul = ({ n, d }: BigFrac, y: BigFrac) => big(n * y.n, d * y.d);
const div = ({ n, d }: BigFrac, y: BigFrac) => big(n * y.d, d * y.n);
const k = (v: number) => big(B(v));
export const sub = (x: BigFrac, y: BigFrac) => add(x, mul(k(-1), y));
/** x < y, exactly. */
export const lt = ({ n, d }: BigFrac, y: BigFrac) => n * y.d < y.n * d;
export const sq = (x: BigFrac) => mul(x, x);
export const TWO = k(2);

/** p is in the cut for √2 when p < 0 or p² < 2. */
export const inCut = (p: BigFrac) => p.n < BigInt(0) || lt(sq(p), TWO);

/** The source's next member: q = (2p + 2)/(p + 2). */
export const nextUp = (p: BigFrac) => div(add(mul(k(2), p), TWO), add(p, TWO));

/** The source's chain for p < q, line by line: [left side, right side] of each inequality. */
export function ltChain(p: BigFrac): [BigFrac, BigFrac][] {
  const twoP = mul(k(2), p);
  return [
    [sq(p), TWO],
    [add(sq(p), twoP), add(TWO, twoP)],
    [mul(p, add(p, TWO)), add(TWO, twoP)],
    [p, nextUp(p)],
  ];
}

/** The source's chain for q² < 2: p² < 2, 2p² + 4p + 2 < p² + 4p + 4, …, (2p + 2)²/(p + 2)² < 2, q² < 2. */
export function sqChain(p: BigFrac): [BigFrac, BigFrac][] {
  const p2 = sq(p);
  const four = mul(k(4), p);
  const upper = add(add(p2, four), k(4));
  const top = sq(add(mul(k(2), p), TWO));
  const bottom = sq(add(p, TWO));
  return [
    [p2, TWO],
    [add(add(mul(k(2), p2), four), TWO), upper],
    [add(add(mul(k(4), p2), mul(k(8), p)), k(4)), mul(TWO, upper)],
    [top, mul(TWO, bottom)],
    [div(top, bottom), TWO],
    [sq(nextUp(p)), TWO],
  ];
}

/** The ladder from p: p, q, the q of q, …, `rungs` members in all, each still in the cut and larger than the last. */
export const ladder = (p: BigFrac, rungs: number): BigFrac[] =>
  reduce(range(1, rungs), (acc: BigFrac[]) => [...acc, nextUp(acc[acc.length - 1])], [p]);

/** A fraction as text, e.g. 41/29. */
export const writeBig = ({ d, n }: BigFrac) => (d === BigInt(1) ? `${n}` : `${n}/${d}`).replace(/-/g, "−");

/** x ≥ 0 cut off (not rounded) to `places` decimals, with the given decimal mark, e.g. 1,41379. */
export function decimalCut(x: BigFrac, places: number, mark: string) {
  const scaled = (abs(x.n) * B(10) ** B(places)) / x.d;
  const digits = padStart(`${scaled}`, places + 1, "0");
  const whole = digits.slice(0, digits.length - places);
  return `${x.n < BigInt(0) ? "−" : ""}${whole}${mark}${digits.slice(digits.length - places)}`;
}

/** The chains' sides written out, for display. */
export const writePairs = (chain: [BigFrac, BigFrac][]) => map(chain, ([l, r]) => ({ l: writeBig(l), r: writeBig(r), isOk: lt(l, r) }));
