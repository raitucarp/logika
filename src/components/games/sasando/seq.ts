import { find, range } from "lodash-es";
import { match } from "ts-pattern";
import { abs, add, cmp, div, isqrt, le, lt, mul, parse, pow, q, sub, toNum, type Q } from "./rat";
import type { SeqDef, Str } from "./types";

/**
 * Tunings as functions ℕ → ℚ, evaluated exactly, and the Cauchy test on them.
 * The test never looks at finitely many turns only: each kind of tuning has
 * a closed form, so the largest gap between two pitches after turn ℓ is
 * known for every later turn at once.
 */

const P = (s: string) => parse(s);

export function valueAt(def: SeqDef, n: number): Q {
  return match(def)
    .with({ kind: "const" }, (d) => P(d.a))
    .with({ kind: "inv" }, (d) => add(P(d.a), div(P(d.b), pow(q(n + 1), d.p ?? 1))))
    .with({ kind: "alt" }, (d) => add(P(d.a), div(P(d.b), q(n % 2 === 0 ? n + 1 : -(n + 1)))))
    .with({ kind: "geo" }, (d) => add(P(d.a), mul(P(d.b), pow(P(d.q), n))))
    .with({ kind: "flip" }, (d) => P(n % 2 === 0 ? d.a : d.b))
    .with({ kind: "dec" }, (d) => {
      const scale = BigInt(10) ** BigInt(n);
      return q(isqrt(BigInt(d.r) * scale * scale) + BigInt(d.up ? 1 : 0), scale);
    })
    .exhaustive();
}

/** A string's pitch at turn n (its wrong first turns, if any, come first). */
export const strAt = (s: Str, n: number): Q => (s.first && n < s.first.length ? P(s.first[n]) : valueAt(s.seq, n));

/** The note a tuning settles on, as a float (for judging equal notes only); NaN when it never settles. */
export function limitOf(def: SeqDef): number {
  return match(def)
    .with({ kind: "dec" }, (d) => Math.sqrt(d.r))
    .with({ kind: "flip" }, (d) => (cmp(P(d.a), P(d.b)) === 0 ? toNum(P(d.a)) : NaN))
    .otherwise((d) => toNum(P(d.a)));
}

/** Two notes are one when their difference tends to 0. */
export const sameNote = (x: number, y: number) => Math.abs(x - y) < 1e-9;

/**
 * Do all pitches after turn ℓ lie within ε of each other, for every later
 * turn? `sup` is the least bound on |f(m) − f(n)| for m, n > ℓ and `hit`
 * says whether some pair reaches it (then it must stay below ε).
 */
export function settlesAfter(def: SeqDef, eps: Q, l: number): boolean {
  const ok = (sup: Q, hit: boolean) => (hit ? lt(sup, eps) : le(sup, eps));
  return match(def)
    .with({ kind: "const" }, () => true)
    .with({ kind: "inv" }, (d) => ok(div(abs(P(d.b)), pow(q(l + 2), d.p ?? 1)), false))
    .with({ kind: "alt" }, (d) => ok(mul(abs(P(d.b)), add(q(1, l + 2), q(1, l + 3))), true))
    .with({ kind: "geo" }, (d) => {
      const r = P(d.q);
      const far = mul(abs(P(d.b)), pow(abs(r), l + 1));
      return lt(r, q(0)) ? ok(mul(far, add(q(1), abs(r))), true) : ok(far, false);
    })
    .with({ kind: "flip" }, (d) => ok(abs(sub(P(d.a), P(d.b))), true))
    .with({ kind: "dec" }, (d) => {
      // Later turns lie in [f(ℓ+1), √r) (from above: in (√r, f(ℓ+1)]): the gap stays below |√r − f(ℓ+1)|.
      const next = valueAt(def, l + 1);
      if (!d.up) return le(q(d.r), mul(add(next, eps), add(next, eps)));
      const edge = sub(next, eps);
      return cmp(edge, q(0)) <= 0 || le(mul(edge, edge), q(d.r));
    })
    .exhaustive();
}

/** The earliest gate that works, or null when the tuning never settles within ε. */
export const firstGate = (def: SeqDef, eps: Q, upTo = 400): number | null =>
  find(range(0, upTo), (l) => settlesAfter(def, eps, l)) ?? null;

/**
 * A pair of turns after ℓ whose pitches differ by at least ε: the concrete
 * proof that the gate is too early. Neighbours for swinging tunings; for
 * creeping ones the first turn after the gate against a far enough turn.
 */
export function witness(def: SeqDef, eps: Q, l: number): [number, number] | null {
  if (settlesAfter(def, eps, l)) return null;
  const m = l + 1;
  const far = find(range(l + 2, l + 4000), (n) => !lt(abs(sub(valueAt(def, m), valueAt(def, n))), eps));
  return far === undefined ? null : [m, far];
}
