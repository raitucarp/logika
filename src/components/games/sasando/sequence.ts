import { constant, find, range } from "lodash-es";
import { match } from "ts-pattern";
import {
  absolute,
  add,
  compare,
  divide,
  integerSquareRoot,
  lessOrEqual,
  less,
  multiply,
  parse,
  power,
  rationalOf,
  sub,
  toNumber,
  type Rational,
} from "./rational";
import type { SequenceDefinition, OtherString } from "./types";
import type {
  GeometricTuning,
  WhenAlternatingPitchInput,
  WhenAlternatingSettlesInput,
  WhenConstInput,
  WhenDecimalLimitInput,
  WhenDecimalPitchInput,
  WhenDecimalSettlesInput,
  WhenFlipPitchInput,
  WhenGeometricPitchInput,
  WhenInversePitchInput,
  WhenInverseSettlesInput,
} from "./sequence-types";

/**
 * Tunings as functions ℕ → ℚ, evaluated exactly, and the Cauchy test on them.
 * The test never looks at finitely many turns only: each kind of tuning has
 * a closed form, so the largest gap between two pitches after turn ℓ is
 * known for every later turn at once.
 */

const toRational = (text: string) => parse(text);

const whenConst = ({ basePitch }: WhenConstInput) => toRational(basePitch);

export function valueAt(definition: SequenceDefinition, turn: number): Rational {
  const whenInversePitch = ({ basePitch, offset, power: otherPower }: WhenInversePitchInput) =>
    add(toRational(basePitch), divide(toRational(offset), power(rationalOf(turn + 1), otherPower ?? 1)));
  const whenAlternatingPitch = ({ basePitch, offset }: WhenAlternatingPitchInput) =>
    add(toRational(basePitch), divide(toRational(offset), rationalOf(turn % 2 === 0 ? turn + 1 : -(turn + 1))));
  const whenGeometricPitch = ({ basePitch, offset, ratio }: WhenGeometricPitchInput) =>
    add(toRational(basePitch), multiply(toRational(offset), power(toRational(ratio), turn)));
  const whenFlipPitch = ({ evenPitch, oddPitch }: WhenFlipPitchInput) =>
    toRational(turn % 2 === 0 ? evenPitch : oddPitch);
  const whenDecimalPitch = ({ radicand, up }: WhenDecimalPitchInput) => {
    const scale = BigInt(10) ** BigInt(turn);
    return rationalOf(integerSquareRoot(BigInt(radicand) * scale * scale) + BigInt(up ? 1 : 0), scale);
  };
  return match(definition)
    .with({ kind: "const" }, whenConst)
    .with({ kind: "inv" }, whenInversePitch)
    .with({ kind: "alt" }, whenAlternatingPitch)
    .with({ kind: "geo" }, whenGeometricPitch)
    .with({ kind: "flip" }, whenFlipPitch)
    .with({ kind: "dec" }, whenDecimalPitch)
    .exhaustive();
}

/** A string's pitch at turn n (its wrong first turns, if any, come first). */
export const stringAt = ({ first, sequence }: OtherString, turn: number): Rational =>
  first && turn < first.length ? toRational(first[turn]) : valueAt(sequence, turn);

const whenDecimalLimit = ({ radicand }: WhenDecimalLimitInput) => Math.sqrt(radicand);
const whenFlipLimit = ({ evenPitch, oddPitch }: WhenFlipPitchInput) =>
  compare(toRational(evenPitch), toRational(oddPitch)) === 0 ? toNumber(toRational(evenPitch)) : NaN;
const otherwiseBaseLimit = ({ basePitch }: WhenConstInput) => toNumber(toRational(basePitch));

/** The note a tuning settles on, as a float (for judging equal notes only); NaN when it never settles. */
export function limitOf(definition: SequenceDefinition): number {
  return match(definition)
    .with({ kind: "dec" }, whenDecimalLimit)
    .with({ kind: "flip" }, whenFlipLimit)
    .otherwise(otherwiseBaseLimit);
}

/** Two notes are one when their difference tends to 0. */
export const sameNote = (x: number, y: number) => Math.abs(x - y) < 1e-9;

/**
 * Do all pitches after turn ℓ lie within ε of each other, for every later
 * turn? `sup` is the least bound on |f(m) − f(n)| for m, n > ℓ and `hit`
 * says whether some pair reaches it (then it must stay below ε).
 */
export function settlesAfter(definition: SequenceDefinition, epsilon: Rational, gateTurn: number): boolean {
  const ok = (supremum: Rational, isHit: boolean) => (isHit ? less(supremum, epsilon) : lessOrEqual(supremum, epsilon));
  const whenInverseSettles = ({ offset, power: otherPower }: WhenInverseSettlesInput) =>
    ok(divide(absolute(toRational(offset)), power(rationalOf(gateTurn + 2), otherPower ?? 1)), false);
  const whenAlternatingSettles = ({ offset }: WhenAlternatingSettlesInput) =>
    ok(multiply(absolute(toRational(offset)), add(rationalOf(1, gateTurn + 2), rationalOf(1, gateTurn + 3))), true);
  const whenGeometricSettles = (geometricTuning: GeometricTuning) => {
    const rational = toRational(geometricTuning.ratio);
    const far = multiply(absolute(toRational(geometricTuning.offset)), power(absolute(rational), gateTurn + 1));
    return less(rational, rationalOf(0))
      ? ok(multiply(far, add(rationalOf(1), absolute(rational))), true)
      : ok(far, false);
  };
  const whenFlipSettles = ({ evenPitch, oddPitch }: WhenFlipPitchInput) =>
    ok(absolute(sub(toRational(evenPitch), toRational(oddPitch))), true);
  const whenDecimalSettles = ({ up, radicand }: WhenDecimalSettlesInput) => {
    // Later turns lie in [f(ℓ+1), √r) (from above: in (√r, f(ℓ+1)]): the gap stays below |√r − f(ℓ+1)|.
    const next = valueAt(definition, gateTurn + 1);
    if (!up) return lessOrEqual(rationalOf(radicand), multiply(add(next, epsilon), add(next, epsilon)));
    const edge = sub(next, epsilon);
    return compare(edge, rationalOf(0)) <= 0 || lessOrEqual(multiply(edge, edge), rationalOf(radicand));
  };
  return match(definition)
    .with({ kind: "const" }, constant(true))
    .with({ kind: "inv" }, whenInverseSettles)
    .with({ kind: "alt" }, whenAlternatingSettles)
    .with({ kind: "geo" }, whenGeometricSettles)
    .with({ kind: "flip" }, whenFlipSettles)
    .with({ kind: "dec" }, whenDecimalSettles)
    .exhaustive();
}

/** The earliest gate that works, or null when the tuning never settles within ε. */
export const firstGate = (definition: SequenceDefinition, epsilon: Rational, upTo = 400): number | null => {
  const settlesAtGate = (index: number) => settlesAfter(definition, epsilon, index);
  return find(range(0, upTo), settlesAtGate) ?? null;
};

/**
 * A pair of turns after ℓ whose pitches differ by at least ε: the concrete
 * proof that the gate is too early. Neighbours for swinging tunings; for
 * creeping ones the first turn after the gate against a far enough turn.
 */
export function witness(definition: SequenceDefinition, epsilon: Rational, gateTurn: number): [number, number] | null {
  if (settlesAfter(definition, epsilon, gateTurn)) return null;
  const firstTurn = gateTurn + 1;
  const differsByEpsilon = (index: number) =>
    !less(absolute(sub(valueAt(definition, firstTurn), valueAt(definition, index))), epsilon);
  const far = find(range(gateTurn + 2, gateTurn + 4000), differsByEpsilon);
  return far === undefined ? null : [firstTurn, far];
}
