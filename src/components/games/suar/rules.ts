import { countBy, difference, every, filter, find, fromPairs, isEqual, keys, map, reduce, some, toPairs, uniq, values, xorWith } from "lodash-es";
import { match, P } from "ts-pattern";
import type { Pair, Spec } from "./types";

/**
 * Pure rules of the lighthouse. The code book is a relation R ⊆ A × B (a
 * list of pairs ⟨signal, reply⟩); it is a partial function when no signal
 * has two replies, and total when every signal has one. The agreed book of
 * the night decides every answer: forward questions ask f(x), Koh Ahong's
 * reverse questions ask g(y), the one signal x with f(x) = y.
 */

/** A partial function as a table: a signal missing here is undefined. */
export type Table = Record<string, string>;

export const samePair = (pair: Pair, otherPair: Pair) => pair[0] === otherPair[0] && pair[1] === otherPair[1];
export const hasPair = (book: Pair[], pair: Pair) => some(book, (candidatePair) => samePair(pair, candidatePair));
export const togglePair = (book: Pair[], pair: Pair) => (hasPair(book, pair) ? filter(book, (candidatePair) => !samePair(pair, candidatePair)) : [...book, pair]);
export const repliesOf = (book: Pair[], x: string) => uniq(map(filter(book, ([s]) => s === x), 1));

/** The signals that get light: dom(f), the signals with exactly one reply. */
export const domOf = (signals: string[], book: Pair[]) => filter(signals, (signal) => repliesOf(book, signal).length === 1);

export const tableOf = (book: Pair[]): Table => fromPairs(book);
export const pairsOf = (table: Table): Pair[] => map(toPairs(table), ([x, y]): Pair => [x, y]);

/** The book everything is judged by tonight: the rule's answers, the message's book, or the book on the desk. */
export const agreed = ({ answers, target, book }: Spec): Table => answers ?? target ?? tableOf(book ?? []);

/** Is a table one-to-one (no two signals share a reply)? Then g undoes f. */
export const injective = (table: Table) => every(values(countBy(values(table))), (n) => n === 1);

/** What a boat must be answered: f(x) for a signal, g(y) for a reverse question (null: keep the lamp dark). */
export function wanted(table: Table, signal: string, isReverse = false): string | null {
  if (!isReverse) return table[signal] ?? null;
  const from = filter(keys(table), (key) => table[key] === signal);
  return from.length === 1 ? from[0] : null;
}

export type Verdict = "right" | "wrong" | "invented" | "dark";

/** Judges a lit reply (or darkness, `null`) against what the book wants. */
export const judge = (want: string | null, got: string | null): Verdict =>
  match([want, got] as const)
    .when(([w, g]) => w === g, () => "right" as const)
    .with([null, P.string], () => "invented" as const)
    .with([P.string, null], () => "dark" as const)
    .otherwise(() => "wrong" as const);

export type BookVerdict =
  | { readonly kind: "ok" }
  | { readonly kind: "double"; readonly signal: string; readonly replies: string[] }
  | { readonly kind: "gap"; readonly signals: string[] }
  | { readonly kind: "missing"; readonly signal: string; readonly want: string }
  | { readonly kind: "extra"; readonly signal: string; readonly got: string }
  | { readonly kind: "other"; readonly signal: string; readonly want: string; readonly got: string };

/**
 * Closing the book is judged in the order the concept asks: a signal with
 * two replies (not a partial function), a signal left dark on a night that
 * must be total, then any entry that differs from tonight's message.
 */
export function judgeBook(spec: Spec, book: Pair[]): BookVerdict {
  const { signals, total } = spec;
  const target = spec.target ?? {};
  const checks: (() => BookVerdict | null)[] = [
    () => {
      const signal = find(signals, (signal) => repliesOf(book, signal).length > 1);
      return signal ? { kind: "double", signal, replies: repliesOf(book, signal) } : null;
    },
    () => {
      const gaps = total ? difference(signals, domOf(signals, book)) : [];
      return gaps.length ? { kind: "gap", signals: gaps } : null;
    },
    () => {
      const signal = find(signals, (signal) => (target[signal] ?? null) !== (repliesOf(book, signal)[0] ?? null));
      if (!signal) return null;
      const [want, got] = [target[signal], repliesOf(book, signal)[0]];
      return match(want)
        .returnType<BookVerdict | null>()
        .when(() => want && got, () => ({ kind: "other", signal, want, got }))
        .when(() => want, () => ({ kind: "missing", signal, want }))
        .otherwise(() => ({ kind: "extra", signal, got }));
    },
  ];
  return reduce(checks, (seen: BookVerdict | null, check) => seen ?? check(), null) ?? { kind: "ok" };
}

/** The fewest entries to write or strike to turn the book into tonight's message. */
export const bookPar = ({ notes, book, target }: Spec) => (notes ? xorWith(book ?? [], pairsOf(target ?? {}), isEqual).length : 0);

export const starsFor = (mistakes: number, over: number, [s3, s2]: [number, number] = [1, 3]): 1 | 2 | 3 =>
  match(mistakes)
    .returnType<1 | 2 | 3>()
    .when(() => mistakes === 0 && over <= s3, () => 3)
    .when(() => mistakes <= 1 && over <= s2, () => 2)
    .otherwise(() => 1);
