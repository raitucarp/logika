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

export const samePair = (a: Pair, b: Pair) => a[0] === b[0] && a[1] === b[1];
export const hasPair = (book: Pair[], p: Pair) => some(book, (q) => samePair(p, q));
export const togglePair = (book: Pair[], p: Pair) => (hasPair(book, p) ? filter(book, (q) => !samePair(p, q)) : [...book, p]);
export const repliesOf = (book: Pair[], x: string) => uniq(map(filter(book, ([s]) => s === x), 1));

/** The signals that get light: dom(f), the signals with exactly one reply. */
export const domOf = (signals: string[], book: Pair[]) => filter(signals, (s) => repliesOf(book, s).length === 1);

export const tableOf = (book: Pair[]): Table => fromPairs(book);
export const pairsOf = (t: Table): Pair[] => map(toPairs(t), ([x, y]): Pair => [x, y]);

/** The book everything is judged by tonight: the rule's answers, the message's book, or the book on the desk. */
export const agreed = (spec: Spec): Table => spec.answers ?? spec.target ?? tableOf(spec.book ?? []);

/** Is a table one-to-one (no two signals share a reply)? Then g undoes f. */
export const injective = (t: Table) => every(values(countBy(values(t))), (n) => n === 1);

/** What a boat must be answered: f(x) for a signal, g(y) for a reverse question (null: keep the lamp dark). */
export function wanted(t: Table, signal: string, reverse = false): string | null {
  if (!reverse) return t[signal] ?? null;
  const from = filter(keys(t), (x) => t[x] === signal);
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
  | { kind: "ok" }
  | { kind: "double"; signal: string; replies: string[] }
  | { kind: "gap"; signals: string[] }
  | { kind: "missing"; signal: string; want: string }
  | { kind: "extra"; signal: string; got: string }
  | { kind: "other"; signal: string; want: string; got: string };

/**
 * Closing the book is judged in the order the concept asks: a signal with
 * two replies (not a partial function), a signal left dark on a night that
 * must be total, then any entry that differs from tonight's message.
 */
export function judgeBook(spec: Spec, book: Pair[]): BookVerdict {
  const target = spec.target ?? {};
  const checks: (() => BookVerdict | null)[] = [
    () => {
      const signal = find(spec.signals, (s) => repliesOf(book, s).length > 1);
      return signal ? { kind: "double", signal, replies: repliesOf(book, signal) } : null;
    },
    () => {
      const gaps = spec.total ? difference(spec.signals, domOf(spec.signals, book)) : [];
      return gaps.length ? { kind: "gap", signals: gaps } : null;
    },
    () => {
      const signal = find(spec.signals, (s) => (target[s] ?? null) !== (repliesOf(book, s)[0] ?? null));
      if (!signal) return null;
      const [want, got] = [target[signal], repliesOf(book, signal)[0]];
      return want && got ? { kind: "other", signal, want, got } : want ? { kind: "missing", signal, want } : { kind: "extra", signal, got };
    },
  ];
  return reduce(checks, (seen: BookVerdict | null, check) => seen ?? check(), null) ?? { kind: "ok" };
}

/** The fewest entries to write or strike to turn the book into tonight's message. */
export const bookPar = (spec: Spec) => (spec.notes ? xorWith(spec.book ?? [], pairsOf(spec.target ?? {}), isEqual).length : 0);

export const starsFor = (mistakes: number, over: number, [s3, s2]: [number, number] = [1, 3]): 1 | 2 | 3 =>
  mistakes === 0 && over <= s3 ? 3 : mistakes <= 1 && over <= s2 ? 2 : 1;
