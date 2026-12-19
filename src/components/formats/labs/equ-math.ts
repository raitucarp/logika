import { filter, find, flatMap, map, range, some, take, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import type { EquLink, EquRule, EquSetKind } from "@/data/schema/equinumerosity-lab";

/** What the bench sees in a set of links from the left row to the right row, never counting either row. */
export interface MatchReport {
  /** Left members with no link yet. */
  readonly missing: string[];
  /** Left members with two or more links. */
  readonly doubled: string[];
  /** Right members reached from two or more left members, with the first two of them. */
  readonly shared: { to: string; from: string; from2: string }[];
  /** Right members nobody reaches. */
  readonly idle: string[];
  readonly isFunction: boolean;
  readonly isInjective: boolean;
  readonly isSurjective: boolean;
  readonly isBijective: boolean;
}

export const sources = (links: EquLink[], to: string) => map(filter(links, { to }), "from");
export const targets = (links: EquLink[], from: string) => map(filter(links, { from }), "to");

/** Judges links between `left` and `right` (by id): function, injective, surjective, bijective. */
export function judgeLinks(left: string[], right: string[], links: EquLink[]): MatchReport {
  const missing = filter(left, (a) => targets(links, a).length === 0);
  const doubled = filter(left, (a) => targets(links, a).length > 1);
  const shared = flatMap(right, (b) => {
    const from = uniqBy(sources(links, b), (x) => x);
    return from.length > 1 ? [{ to: b, from: from[0], from2: from[1] }] : [];
  });
  const idle = filter(right, (b) => sources(links, b).length === 0);
  const isFunction = missing.length === 0 && doubled.length === 0;
  const isInjective = isFunction && shared.length === 0;
  const isSurjective = isFunction && idle.length === 0;
  return { missing, doubled, shared, idle, isFunction, isInjective, isSurjective, isBijective: isInjective && isSurjective };
}

/** Adds the link a → b, or takes it away if it is already laid. */
export const toggleLink = (links: EquLink[], from: string, to: string) =>
  some(links, { from, to }) ? filter(links, (l) => !(l.from === from && l.to === to)) : [...links, { from, to }];

/** Inaq Sinah's way: one plate by each diner, in order, until diners or plates run out. */
export const layInOrder = (left: string[], right: string[]): EquLink[] =>
  map(take(left, Math.min(left.length, right.length)), (from, i) => ({ from, to: right[i] }));

/** Whether v belongs to the endless row `kind`. */
export const inKind = (kind: EquSetKind, v: number) =>
  Number.isInteger(v) &&
  match(kind)
    .with("nat", () => v >= 0)
    .with("posInt", () => v >= 1)
    .with("evens", () => v >= 0 && v % 2 === 0)
    .with("int", () => true)
    .exhaustive();

/** The first k members of a row in its listing order (ℤ as 0, 1, −1, 2, −2, …). */
export const listing = (kind: EquSetKind, k: number) =>
  match(kind)
    .with("nat", () => range(0, k))
    .with("posInt", () => range(1, k + 1))
    .with("evens", () => map(range(0, k), (n) => 2 * n))
    .with("int", () => map(range(0, k), (i) => (i % 2 === 1 ? (i + 1) / 2 : -i / 2)))
    .exhaustive();

/** The k members drawn on a row, smallest first (ℤ centred on 0). */
export const shownRow = (kind: EquSetKind, k: number) =>
  kind === "int" ? range(-Math.floor((k - 1) / 2), Math.ceil((k + 1) / 2)) : listing(kind, k);

export const applyRule = ({ kind, a, b }: EquRule, n: number) =>
  match(kind)
    .with("linear", () => (a ?? 1) * n + (b ?? 0))
    .with("pairDown", () => (a ?? 1) * Math.floor(n / 2))
    .with("alternate", () => (n % 2 === 0 ? n / 2 : -(n - 1) / 2))
    .with("square", () => n * n)
    .exhaustive();

/** A number as drawn on a row, with a true minus sign. */
export const numText = (v: number) => (v < 0 ? `−${-v}` : String(v));

export interface RuleReport {
  /** A member sent outside the right row, if any. */
  readonly outside: { a: number; b: number } | null;
  /** Two members sharing an image, if any. */
  readonly clash: { a: number; a2: number; b: number } | null;
  /** A member of the right row nobody reaches, if any. */
  readonly miss: number | null;
  readonly isFunction: boolean;
  readonly isInjective: boolean;
  readonly isSurjective: boolean;
  readonly isBijective: boolean;
}

/** How far the bench probes an endless rule for witnesses. */
const PROBE = 200;
const TARGETS = 25;

/** Judges a rule between two endless rows by searching its first members for the witness of each failure. */
export function judgeRule(from: EquSetKind, to: EquSetKind, rule: EquRule): RuleReport {
  const xs = listing(from, PROBE);
  const f = (x: number) => applyRule(rule, x);
  const out = find(xs, (x) => !inKind(to, f(x)));
  const second = find(xs, (x, i) => some(take(xs, i), (w) => f(w) === f(x)));
  const first = second === undefined ? undefined : find(xs, (w) => f(w) === f(second));
  const miss = find(listing(to, TARGETS), (y) => !some(xs, (x) => f(x) === y));
  const isFunction = out === undefined;
  const isInjective = isFunction && second === undefined;
  const isSurjective = isFunction && miss === undefined;
  return {
    outside: out === undefined ? null : { a: out, b: f(out) },
    clash: second === undefined || first === undefined ? null : { a: first, a2: second, b: f(second) },
    miss: miss ?? null,
    isFunction,
    isInjective,
    isSurjective,
    isBijective: isInjective && isSurjective,
  };
}
