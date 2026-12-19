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

const P = (text: string) => parse(text);

export function valueAt(definition: SeqDef, n: number): Q {
  return match(definition)
    .with({ kind: "const" }, ({ a }) => P(a))
    .with({ kind: "inv" }, ({ a, b, p }) => add(P(a), div(P(b), pow(q(n + 1), p ?? 1))))
    .with({ kind: "alt" }, ({ a, b }) => add(P(a), div(P(b), q(n % 2 === 0 ? n + 1 : -(n + 1)))))
    .with({ kind: "geo" }, ({ a, b, q }) => add(P(a), mul(P(b), pow(P(q), n))))
    .with({ kind: "flip" }, ({ a, b }) => P(n % 2 === 0 ? a : b))
    .with({ kind: "dec" }, ({ r, up }) => {
      const scale = BigInt(10) ** BigInt(n);
      return q(isqrt(BigInt(r) * scale * scale) + BigInt(up ? 1 : 0), scale);
    })
    .exhaustive();
}

/** A string's pitch at turn n (its wrong first turns, if any, come first). */
export const strAt = ({ first, seq }: Str, n: number): Q => (first && n < first.length ? P(first[n]) : valueAt(seq, n));

/** The note a tuning settles on, as a float (for judging equal notes only); NaN when it never settles. */
export function limitOf(definition: SeqDef): number {
  return match(definition)
    .with({ kind: "dec" }, ({ r }) => Math.sqrt(r))
    .with({ kind: "flip" }, ({ a, b }) => (cmp(P(a), P(b)) === 0 ? toNum(P(a)) : NaN))
    .otherwise(({ a }) => toNum(P(a)));
}

/** Two notes are one when their difference tends to 0. */
export const sameNote = (x: number, y: number) => Math.abs(x - y) < 1e-9;

/**
 * Do all pitches after turn ℓ lie within ε of each other, for every later
 * turn? `sup` is the least bound on |f(m) − f(n)| for m, n > ℓ and `hit`
 * says whether some pair reaches it (then it must stay below ε).
 */
export function settlesAfter(definition: SeqDef, eps: Q, l: number): boolean {
  const ok = (sup: Q, isHit: boolean) => (isHit ? lt(sup, eps) : le(sup, eps));
  return match(definition)
    .with({ kind: "const" }, () => true)
    .with({ kind: "inv" }, ({ b, p }) => ok(div(abs(P(b)), pow(q(l + 2), p ?? 1)), false))
    .with({ kind: "alt" }, ({ b }) => ok(mul(abs(P(b)), add(q(1, l + 2), q(1, l + 3))), true))
    .with({ kind: "geo" }, (d) => {
      const rational = P(d.q);
      const far = mul(abs(P(d.b)), pow(abs(rational), l + 1));
      return lt(rational, q(0)) ? ok(mul(far, add(q(1), abs(rational))), true) : ok(far, false);
    })
    .with({ kind: "flip" }, ({ a, b }) => ok(abs(sub(P(a), P(b))), true))
    .with({ kind: "dec" }, ({ up, r }) => {
      // Later turns lie in [f(ℓ+1), √r) (from above: in (√r, f(ℓ+1)]): the gap stays below |√r − f(ℓ+1)|.
      const next = valueAt(definition, l + 1);
      if (!up) return le(q(r), mul(add(next, eps), add(next, eps)));
      const edge = sub(next, eps);
      return cmp(edge, q(0)) <= 0 || le(mul(edge, edge), q(r));
    })
    .exhaustive();
}

/** The earliest gate that works, or null when the tuning never settles within ε. */
export const firstGate = (definition: SeqDef, eps: Q, upTo = 400): number | null =>
  find(range(0, upTo), (l) => settlesAfter(definition, eps, l)) ?? null;

/**
 * A pair of turns after ℓ whose pitches differ by at least ε: the concrete
 * proof that the gate is too early. Neighbours for swinging tunings; for
 * creeping ones the first turn after the gate against a far enough turn.
 */
export function witness(definition: SeqDef, eps: Q, l: number): [number, number] | null {
  if (settlesAfter(definition, eps, l)) return null;
  const m = l + 1;
  const far = find(range(l + 2, l + 4000), (n) => !lt(abs(sub(valueAt(definition, m), valueAt(definition, n))), eps));
  return far === undefined ? null : [m, far];
}
