import { filter, map, range, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { RuleKey, SetKey } from "./types";

/**
 * Pure arithmetic of the endless rows: which whole numbers belong to a set,
 * the start of a row as it is drawn, the candidate rules (each with the
 * numbers that could be sent to a given one), and what a rule does at one
 * position. A position is checked exactly; nothing here claims that a few
 * checks prove a rule for every position.
 */

export const inSet = (set: SetKey, n: number) =>
  Number.isInteger(n) &&
  match(set)
    .with("zpos", () => n >= 1)
    .with("nat", () => n >= 0)
    .with("even", () => n >= 0 && n % 2 === 0)
    .with("odd", () => n >= 1 && Math.abs(n % 2) === 1)
    .with("int", () => true)
    .exhaustive();

/** True when the row runs on both ways (… −1 0 1 …). */
export const twoWays = (set: SetKey) => set === "int";

/** The first `count` members as drawn (ℤ is centred on 0, so count is odd). */
export const windowOf = (set: SetKey, count: number): number[] =>
  match(set)
    .with("zpos", () => range(1, count + 1))
    .with("nat", () => range(count))
    .with("even", () => map(range(count), (index) => 2 * index))
    .with("odd", () => map(range(count), (index) => 2 * index + 1))
    .with("int", () => range(-Math.floor(count / 2), Math.floor(count / 2) + 1))
    .exhaustive();

interface Rule {
  readonly f: (n: number) => number;
  /** Numbers that might be sent to y (checked again with f). */
  readonly pre: (y: number) => number[];
}

const isEven = (n: number) => n % 2 === 0;

export const RULES: Record<RuleKey, Rule> = {
  sama: { f: (n) => n, pre: (y) => [y] },
  kurang1: { f: (n) => n - 1, pre: (y) => [y + 1] },
  tambah1: { f: (n) => n + 1, pre: (y) => [y - 1] },
  dua: { f: (n) => 2 * n, pre: (y) => [y / 2] },
  duaTambah1: { f: (n) => 2 * n + 1, pre: (y) => [(y - 1) / 2] },
  duaKurang1: { f: (n) => 2 * n - 1, pre: (y) => [(y + 1) / 2] },
  duaTambah2: { f: (n) => 2 * n + 2, pre: (y) => [(y - 2) / 2] },
  separuh: { f: (n) => Math.floor(n / 2), pre: (y) => [2 * y, 2 * y + 1] },
  selang: { f: (n) => (isEven(n) ? n / 2 : (1 - n) / 2), pre: (y) => [y > 0 ? 2 * y : 1 - 2 * y] },
  selangKeliru: { f: (n) => (isEven(n) ? n / 2 : -(n + 1) / 2), pre: (y) => [match(y)
    .when(() => y > 0, () => 2 * y)
    .when(() => y < 0, () => -2 * y - 1)
    .otherwise(() => 0)] },
  negatif: { f: (n) => -n, pre: (y) => [-y] },
};

/**
 * What a rule says at one position. Forward (a diner x): "ok" with its plate,
 * or "keluar" when the number it names is not a plate at all. Backward (a
 * plate y): "ok" with its only diner, "kosong" when no diner is sent there
 * (not onto), "ganda" when several are (not one to one).
 */
export type Probe =
  | { readonly kind: "ok"; readonly n: number }
  | { readonly kind: "keluar"; readonly n: number }
  | { readonly kind: "kosong" }
  | { readonly kind: "ganda"; readonly ns: number[] };

export function forward(rule: RuleKey, to: SetKey, x: number): Probe {
  const y = RULES[rule].f(x);
  return inSet(to, y) ? { kind: "ok", n: y } : { kind: "keluar", n: y };
}

export function backward(rule: RuleKey, from: SetKey, y: number): Probe {
  const { f, pre } = RULES[rule];
  const xs = filter(uniq(pre(y)), (x) => inSet(from, x) && f(x) === y);
  return match(xs.length)
    .with(0, (): Probe => ({ kind: "kosong" }))
    .with(1, (): Probe => ({ kind: "ok", n: xs[0] }))
    .otherwise((): Probe => ({ kind: "ganda", ns: xs }));
}

/** The probe of position n on a side, or null when n is not a member of that side's set. */
export function probeAt(rule: RuleKey, sets: [SetKey, SetKey], side: "top" | "bottom", n: number): Probe | null {
  const [from, to] = sets;
  if (side === "top") return inSet(from, n) ? forward(rule, to, n) : null;
  return inSet(to, n) ? backward(rule, from, n) : null;
}

/** The answer a check expects: the partner, or "gagal" when the rule gives no single partner there. */
export const answerOf = (probe: Probe): number | "gagal" => (probe.kind === "ok" ? probe.n : "gagal");
