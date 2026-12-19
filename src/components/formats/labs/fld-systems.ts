import { filter, find, map, range } from "lodash-es";
import type { FldSystemId } from "@/data/schema/ordered-fields-lab";
import { addF, eqF, frac, int, invF, leqF, modN, mulF, negF, type Frac } from "./fld-math";

/**
 * A number system as Indah inspects it: a window of members, its + and ×, its order ≤, its 0 and 1 (null when
 * the system has none), and exact partner rules for the two inverse laws (null: no partner anywhere in the system).
 */
export interface FldStructure {
  readonly id: FldSystemId;
  /** Members shown and searched, in increasing order. */
  readonly window: Frac[];
  /** True when the window is the whole system, so checking every case is already a proof. */
  readonly isFinite: boolean;
  readonly add: (a: Frac, b: Frac) => Frac;
  readonly mul: (a: Frac, b: Frac) => Frac;
  readonly leq: (a: Frac, b: Frac) => boolean;
  readonly zero: Frac | null;
  readonly one: Frac | null;
  readonly neg: (a: Frac) => Frac | null;
  readonly inv: (a: Frac) => Frac | null;
  /** Every non-empty subset with an upper bound has a least upper bound (settled by argument, see the JSON). */
  readonly isComplete: boolean;
  /** For clock arithmetic: how many hours the clock has. */
  readonly modulus?: number;
}

const ints = (lo: number, hi: number, step = 1) => map(range(lo, hi + 1, step), int);
const RAT_WINDOW = [frac(-2), frac(-3, 2), frac(-1), frac(-1, 2), frac(-1, 3), frac(0), frac(1, 3), frac(1, 2), frac(1), frac(3, 2), frac(2)];

/** The ordinary +, ×, ≤ of fractions, with additive inverse −a. */
const ordinary = { add: addF, mul: mulF, leq: leqF, zero: int(0), neg: negF, isComplete: true };

/** Clock arithmetic with m hours: +, × taken modulo m, ordered as the clock face is numbered, 0 < 1 < … < m − 1. */
function clock(id: FldSystemId, m: number): FldStructure {
  const window = ints(0, m - 1);
  const wrap = (v: number) => int(modN(v, m));
  const partner = (a: Frac, op: (x: Frac, y: Frac) => Frac, target: Frac) => find(window, (b) => eqF(op(a, b), target)) ?? null;
  const add = ({ n }: Frac, b: Frac) => wrap(n + b.n);
  const mul = ({ n }: Frac, b: Frac) => wrap(n * b.n);
  return {
    id,
    window,
    isFinite: true,
    add,
    mul,
    leq: ({ n }, b) => n <= b.n,
    zero: int(0),
    one: int(1),
    neg: (a) => partner(a, add, int(0)),
    inv: (a) => partner(a, mul, int(1)),
    isComplete: true,
    modulus: m,
  };
}

/** The six systems on Indah's board: ℕ, ℤ, ℚ, the even integers, and the extra clocks of five and six hours. */
export const SYSTEMS: Record<FldSystemId, FldStructure> = {
  /** ℕ: only 0 has an additive partner (a + b ≥ a), only 1 a multiplicative one. */
  nat: { ...ordinary, id: "nat", window: ints(0, 6), isFinite: false, one: int(1), neg: (a) => (a.n === 0 ? a : null), inv: (a) => (a.n === 1 ? a : null) },
  /** ℤ: −a always; but a × b = 1 only for a = ±1. */
  int: { ...ordinary, id: "int", window: ints(-3, 3), isFinite: false, one: int(1), inv: (a) => (Math.abs(a.n) === 1 ? a : null) },
  /** ℚ: −a and 1/a. */
  rat: { ...ordinary, id: "rat", window: RAT_WINDOW, isFinite: false, one: int(1), inv: (a) => (a.n === 0 ? null : invF(a)), isComplete: false },
  /** The even integers: closed under +, ×, with 0 and −a, but 1 is odd, so there is no 1 and nothing to invert to. */
  even: { ...ordinary, id: "even", window: ints(-6, 6, 2), isFinite: false, one: null, inv: () => null },
  mod5: clock("mod5", 5),
  mod6: clock("mod6", 6),
};

/** The window without 0: the members the multiplicative-inverse law speaks about. */
export const nonZero = ({ window, zero }: FldStructure) => filter(window, (a) => !(zero && eqF(a, zero)));
