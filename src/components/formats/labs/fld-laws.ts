import { every, find, flatMap, identity, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { FldLawId } from "@/data/schema/ordered-fields-lab";
import { bySearch, eqF, type Frac } from "./fld-math";
import { nonZero, type FldStructure } from "./fld-systems";

/**
 * How a check ends. fail: a counterexample was found (one is enough); none: some member has no partner, or the
 * needed 0 or 1 is not in the system, anywhere; proved: every case of a finite system was checked; window: no
 * failure among the cases of the window, so a pass still needs a proof for every member.
 */
export type FldStatus = "fail" | "none" | "proved" | "window";

/** One case of a law: the members a, b, c and the two sides l, r that should agree. */
export interface FldCase {
  readonly a: Frac;
  readonly b: Frac;
  readonly c: Frac;
  readonly l: Frac;
  readonly r: Frac;
}

export interface FldCheck {
  readonly law: FldLawId;
  readonly status: FldStatus;
  readonly checked: number;
  /** fail: the counterexample; none: `a` is the member left without a partner. */
  readonly witness: FldCase | null;
  /** Each member of the window with its partner (the two inverse laws); null: none anywhere. */
  readonly partners: { a: Frac; b: Frac | null }[];
  /** The 0 or 1 an identity law uses; null when the system has none. */
  readonly element: Frac | null;
}

/** A law for all members: its arity and, for one case, both sides and whether the case passes. */
interface Universal {
  readonly arity: 1 | 2 | 3;
  readonly side: (s: FldStructure, a: Frac, b: Frac, c: Frac) => { l: Frac; r: Frac; isOk: boolean };
}

const same = (l: Frac, r: Frac) => ({ l, r, isOk: eqF(l, r) });

const UNIVERSAL: Partial<Record<FldLawId, Universal>> = {
  assocAdd: { arity: 3, side: (s, a, b, c) => same(s.add(a, s.add(b, c)), s.add(s.add(a, b), c)) },
  assocMul: { arity: 3, side: (s, a, b, c) => same(s.mul(s.mul(a, b), c), s.mul(a, s.mul(b, c))) },
  commAdd: { arity: 2, side: (s, a, b) => same(s.add(a, b), s.add(b, a)) },
  commMul: { arity: 2, side: (s, a, b) => same(s.mul(a, b), s.mul(b, a)) },
  distrib: { arity: 3, side: (s, a, b, c) => same(s.mul(a, s.add(b, c)), s.add(s.mul(a, b), s.mul(a, c))) },
  /** ≤ is a total order: reflexive, connected, antisymmetric and transitive, all checked on one triple. */
  total: {
    arity: 3,
    side: (s, a, b, c) => ({
      l: a,
      r: b,
      isOk: s.leq(a, a) && (s.leq(a, b) || s.leq(b, a)) && (!(s.leq(a, b) && s.leq(b, a)) || eqF(a, b)) && (!(s.leq(a, b) && s.leq(b, c)) || s.leq(a, c)),
    }),
  },
  ordAdd: {
    arity: 3,
    side: (s, a, b, c) => {
      const l = s.add(a, c);
      const r = s.add(b, c);
      return { l, r, isOk: !s.leq(a, b) || s.leq(l, r) };
    },
  },
  ordMul: {
    arity: 3,
    side: (s, a, b, c) => {
      const l = s.mul(a, c);
      const r = s.mul(b, c);
      return { l, r, isOk: !(s.leq(a, b) && s.zero !== null && s.leq(s.zero, c)) || s.leq(l, r) };
    },
  },
};

/** The window in search order, so that the first witness found is a small one. */
const searchOrder = ({ window }: FldStructure) => bySearch(window, identity);

/** Every tuple of the window of the given arity (unused places repeat the first member). */
function tuples(s: FldStructure, arity: number): Frac[][] {
  const w = searchOrder(s);
  const grow = (acc: Frac[][]) => flatMap(acc, (t) => map(w, (x) => [...t, x]));
  const singles = map(w, (x) => [x]);
  const full = match(arity)
    .with(1, () => singles)
    .with(2, () => grow(singles))
    .otherwise(() => grow(grow(singles)));
  return map(full, (t) => [t[0], t[1] ?? t[0], t[2] ?? t[0]]);
}

/** Passing every case of the window is a proof only when the window is the whole system. */
const passOf = ({ isFinite }: FldStructure): FldStatus => (isFinite ? "proved" : "window");
const verdictOf = (s: FldStructure, witness: FldCase | null): FldStatus => (witness ? "fail" : passOf(s));
const base = (law: FldLawId, checked: number) => ({ law, checked, witness: null, partners: [], element: null });

function universal(s: FldStructure, law: FldLawId, u: Universal): FldCheck {
  const all = tuples(s, u.arity);
  const bad = find(all, ([a, b, c]) => !u.side(s, a, b, c).isOk);
  const witness = bad ? { a: bad[0], b: bad[1], c: bad[2], ...u.side(s, bad[0], bad[1], bad[2]) } : null;
  return { ...base(law, size(all)), status: verdictOf(s, witness), witness };
}

/** a + 0 = a or a × 1 = a, with the system's own 0 or 1; with no 1 at all, the law cannot be met. */
function identityLaw(s: FldStructure, law: FldLawId, element: Frac | null, op: (a: Frac, b: Frac) => Frac): FldCheck {
  if (!element) {
    const w = searchOrder(s);
    const killer = find(w, (a) => every(w, (e) => !eqF(op(a, e), a))) ?? w[0];
    return { ...base(law, size(w)), status: "none", witness: { a: killer, b: killer, c: killer, l: killer, r: killer } };
  }
  const bad = find(searchOrder(s), (a) => !eqF(op(a, element), a));
  const witness = bad ? { a: bad, b: element, c: element, l: op(bad, element), r: bad } : null;
  return { ...base(law, size(s.window)), status: verdictOf(s, witness), witness, element };
}

/** Every member (every non-zero one, for ×) and its partner by the system's exact rule; null: none anywhere. */
function inverse(s: FldStructure, law: FldLawId, members: Frac[], partner: (a: Frac) => Frac | null, element: Frac | null): FldCheck {
  const partners = map(members, (a) => ({ a, b: element ? partner(a) : null }));
  const lonely = find(bySearch(partners, ({ a }) => a), ({ b }) => b === null);
  const witness = lonely ? { a: lonely.a, b: lonely.a, c: lonely.a, l: lonely.a, r: lonely.a } : null;
  return { ...base(law, size(members)), status: lonely ? "none" : passOf(s), witness, partners, element };
}

/** Checks one law in one system, exactly: see `FldStatus` for what each ending means. */
export function inspect(s: FldStructure, law: FldLawId): FldCheck {
  return match(law)
    .with("idAdd", () => identityLaw(s, law, s.zero, s.add))
    .with("idMul", () => identityLaw(s, law, s.one, s.mul))
    .with("invAdd", () => inverse(s, law, s.window, s.neg, s.zero))
    .with("invMul", () => inverse(s, law, nonZero(s), s.inv, s.one))
    .with("complete", () => ({ ...base(law, 0), status: s.isComplete ? passOf(s) : ("none" as const) }))
    .otherwise(() => {
      const u = UNIVERSAL[law];
      return u ? universal(s, law, u) : { ...base(law, 0), status: "window" as const };
    });
}

/** The thirteen checks in the order of Indah's list. */
export const LAW_ORDER: FldLawId[] = ["assocAdd", "assocMul", "commAdd", "commMul", "idAdd", "idMul", "invAdd", "distrib", "total", "ordAdd", "ordMul", "invMul", "complete"];
export const RING_LAWS = LAW_ORDER.slice(0, 8);
export const ORDER_LAWS: FldLawId[] = ["total", "ordAdd", "ordMul"];
