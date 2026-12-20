import { constant, filter, map, range, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { RuleKey, SetKey } from "./types";

/**
 * Pure arithmetic of the endless rows: which whole numbers belong to a set,
 * the start of a row as it is drawn, the candidate rules (each with the
 * numbers that could be sent to a given one), and what a rule does at one
 * position. A position is checked exactly; nothing here claims that a few
 * checks prove a rule for every position.
 */

export const inSet = (set: SetKey, number: number) => {
  const whenOddMember = () => number >= 1 && Math.abs(number % 2) === 1;
  return (
    Number.isInteger(number) &&
    match(set)
      .with("zpos", constant(number >= 1))
      .with("nat", constant(number >= 0))
      .with("even", constant(number >= 0 && number % 2 === 0))
      .with("odd", whenOddMember)
      .with("int", constant(true))
      .exhaustive()
  );
};

/** True when the row runs on both ways (… −1 0 1 …). */
export const twoWays = (set: SetKey) => set === "int";

const toEvenNumber = (index: number) => 2 * index;
const toOddNumber = (index: number) => 2 * index + 1;

/** The first `count` members as drawn (ℤ is centred on 0, so count is odd). */
export const windowOf = (set: SetKey, count: number): number[] => {
  const whenZpos = () => range(1, count + 1);
  const whenNat = () => range(count);
  const whenEven = () => map(range(count), toEvenNumber);
  const whenOddWindow = () => map(range(count), toOddNumber);
  const whenIntegerWindow = () => range(-Math.floor(count / 2), Math.floor(count / 2) + 1);
  return match(set)
    .with("zpos", whenZpos)
    .with("nat", whenNat)
    .with("even", whenEven)
    .with("odd", whenOddWindow)
    .with("int", whenIntegerWindow)
    .exhaustive();
};

interface Rule {
  readonly apply: (number: number) => number;
  /** Numbers that might be sent to y (checked again with f). */
  readonly pre: (y: number) => number[];
}

const isEven = (number: number) => number % 2 === 0;

export const RULES: Record<RuleKey, Rule> = {
  sama: { apply: (number) => number, pre: (y) => [y] },
  kurang1: { apply: (number) => number - 1, pre: (y) => [y + 1] },
  tambah1: { apply: (number) => number + 1, pre: (y) => [y - 1] },
  dua: { apply: (number) => 2 * number, pre: (y) => [y / 2] },
  duaTambah1: { apply: (number) => 2 * number + 1, pre: (y) => [(y - 1) / 2] },
  duaKurang1: { apply: (number) => 2 * number - 1, pre: (y) => [(y + 1) / 2] },
  duaTambah2: { apply: (number) => 2 * number + 2, pre: (y) => [(y - 2) / 2] },
  separuh: { apply: (number) => Math.floor(number / 2), pre: (y) => [2 * y, 2 * y + 1] },
  selang: {
    apply: (number) => (isEven(number) ? number / 2 : (1 - number) / 2),
    pre: (y) => [y > 0 ? 2 * y : 1 - 2 * y],
  },
  selangKeliru: {
    apply: (number) => (isEven(number) ? number / 2 : -(number + 1) / 2),
    pre: (y) => [
      match(y)
        .when(constant(y > 0), constant(2 * y))
        .when(constant(y < 0), constant(-2 * y - 1))
        .otherwise(constant(0)),
    ],
  },
  negatif: { apply: (number) => -number, pre: (y) => [-y] },
};

/**
 * What a rule says at one position. Forward (a diner x): "ok" with its plate,
 * or "keluar" when the number it names is not a plate at all. Backward (a
 * plate y): "ok" with its only diner, "kosong" when no diner is sent there
 * (not onto), "ganda" when several are (not one to one).
 */
export type Probe =
  | { readonly kind: "ok"; readonly partner: number }
  | { readonly kind: "keluar"; readonly partner: number }
  | { readonly kind: "kosong" }
  | { readonly kind: "ganda"; readonly partners: number[] };

export function forward(rule: RuleKey, to: SetKey, x: number): Probe {
  const y = RULES[rule].apply(x);
  return inSet(to, y) ? { kind: "ok", partner: y } : { kind: "keluar", partner: y };
}

const whenZero = (): Probe => ({ kind: "kosong" });

export function backward(rule: RuleKey, from: SetKey, y: number): Probe {
  const { apply, pre } = RULES[rule];
  const isSentToPosition = (x: number) => inSet(from, x) && apply(x) === y;
  const xValues = filter(uniq(pre(y)), isSentToPosition);
  const whenOne = (): Probe => ({ kind: "ok", partner: xValues[0] });
  const otherwiseDoubled = (): Probe => ({ kind: "ganda", partners: xValues });
  return match(xValues.length).with(0, whenZero).with(1, whenOne).otherwise(otherwiseDoubled);
}

type Side = "top" | "bottom";

/** The probe of position n on a side, or null when n is not a member of that side's set. */
export function probeAt(rule: RuleKey, sets: [SetKey, SetKey], side: Side, position: number): Probe | null {
  const [from, to] = sets;
  if (side === "top") return inSet(from, position) ? forward(rule, to, position) : null;
  return inSet(to, position) ? backward(rule, from, position) : null;
}

/** The answer a check expects: the partner, or "gagal" when the rule gives no single partner there. */
export const answerOf = (probe: Probe): number | "gagal" => (probe.kind === "ok" ? probe.partner : "gagal");
