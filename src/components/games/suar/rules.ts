import { constant, countBy, difference, every, filter, find, isEqual, keys, reduce, values, xorWith } from "lodash-es";
import { match, P } from "ts-pattern";
import type { Pair, Specification } from "./types";
import {
  isSignalCountOfOne,
  isWantedReplyOfGivenReply,
  otherwiseWrong,
  whenMissingAndString,
  whenStringAndMissing,
  whenWantedReplyOfGivenReply,
} from "./rules-helpers";
import { domainOf, pairsOf, repliesOf, Table, tableOf } from "./signal-table";

type Check = () => BookVerdict | null;

/**
 * Pure rules of the lighthouse. The code book is a relation R ⊆ A × B (a
 * list of pairs ⟨signal, reply⟩); it is a partial function when no signal
 * has two replies, and total when every signal has one. The agreed book of
 * the night decides every answer: forward questions ask f(x), Koh Ahong's
 * reverse questions ask g(y), the one signal x with f(x) = y.
 */


/** The book everything is judged by tonight: the rule's answers, the message's book, or the book on the desk. */
export const agreed = ({ answers, target, book }: Specification): Table => answers ?? target ?? tableOf(book ?? []);

/** Is a table one-to-one (no two signals share a reply)? Then g undoes f. */
export const injective = (table: Table) => every(values(countBy(values(table))), isSignalCountOfOne);

/** What a boat must be answered: f(x) for a signal, g(y) for a reverse question (null: keep the lamp dark). */
export function wanted(table: Table, signal: string, isReverse = false): string | null {
  if (!isReverse) return table[signal] ?? null;
  const hasSignalAsReply = (key: string) => table[key] === signal;
  const from = filter(keys(table), hasSignalAsReply);
  return from.length === 1 ? from[0] : null;
}

export type Verdict = "right" | "wrong" | "invented" | "dark";

/** Judges a lit reply (or darkness, `null`) against what the book wants. */
export const judge = (want: string | null, got: string | null): Verdict =>
  match([want, got] as const)
    .when(isWantedReplyOfGivenReply, whenWantedReplyOfGivenReply)
    .with([null, P.string], whenMissingAndString)
    .with([P.string, null], whenStringAndMissing)
    .otherwise(otherwiseWrong);

export type BookVerdict =
  | { readonly kind: "ok" }
  | { readonly kind: "double"; readonly signal: string; readonly replies: string[] }
  | { readonly kind: "gap"; readonly signals: string[] }
  | { readonly kind: "missing"; readonly signal: string; readonly want: string }
  | { readonly kind: "extra"; readonly signal: string; readonly got: string }
  | { readonly kind: "other"; readonly signal: string; readonly want: string; readonly got: string };

const keepFirstVerdict = (seen: BookVerdict | null, check: Check) => seen ?? check();

/**
 * Closing the book is judged in the order the concept asks: a signal with
 * two replies (not a partial function), a signal left dark on a night that
 * must be total, then any entry that differs from tonight's message.
 */
export function judgeBook(specification: Specification, book: Pair[]): BookVerdict {
  const { signals, total } = specification;
  const target = specification.target ?? {};
  const checks: (() => BookVerdict | null)[] = [
    () => {
      const isLengthAboveOne = (signal: string) => repliesOf(book, signal).length > 1;
      const signal = find(signals, isLengthAboveOne);
      return signal ? { kind: "double", signal, replies: repliesOf(book, signal) } : null;
    },
    () => {
      const gaps = total ? difference(signals, domainOf(signals, book)) : [];
      return gaps.length ? { kind: "gap", signals: gaps } : null;
    },
    () => {
      const isWronglyAnswered = (signal: string) => (target[signal] ?? null) !== (repliesOf(book, signal)[0] ?? null);
      const signal = find(signals, isWronglyAnswered);
      if (!signal) return null;
      const [want, got] = [target[signal], repliesOf(book, signal)[0]];
      const whenHasWantAndGot = (): BookVerdict | null => ({ kind: "other", signal, want, got });
      const whenHasWant = (): BookVerdict | null => ({ kind: "missing", signal, want });
      const otherwiseExtra = (): BookVerdict | null => ({ kind: "extra", signal, got });
      return match(want)
        .returnType<BookVerdict | null>()
        .when(constant(want && got), whenHasWantAndGot)
        .when(constant(want), whenHasWant)
        .otherwise(otherwiseExtra);
    },
  ];
  return reduce(checks, keepFirstVerdict, null) ?? { kind: "ok" };
}

/** The fewest entries to write or strike to turn the book into tonight's message. */
export const bookParent = ({ notes, book, target }: Specification) => (notes ? xorWith(book ?? [], pairsOf(target ?? {}), isEqual).length : 0);

export const starsFor = (
  mistakes: number,
  over: number,
  [threeStarLimit, twoStarLimit]: [number, number] = [1, 3]
): 1 | 2 | 3 =>
  match(mistakes)
    .returnType<1 | 2 | 3>()
    .when(constant(mistakes === 0 && over <= threeStarLimit), constant(3))
    .when(constant(mistakes <= 1 && over <= twoStarLimit), constant(2))
    .otherwise(constant(1));
