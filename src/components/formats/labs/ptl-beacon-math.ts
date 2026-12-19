import { filter, fromPairs, includes, map, size } from "lodash-es";
import { match } from "ts-pattern";
import { readBook, repliesOf, sortEntries, type Entry } from "./ptl-book-math";

/** How a boat's exchange went: not asked yet, answered, left dark, or the lamp flickered between two replies. */
export type ExchangeTone = "idle" | "answered" | "dark" | "flicker";

/**
 * The relation in the lighthouse: the book's lines, plus (when "serial" is on) the extra lines that give
 * every signal the book leaves dark a reply. Signals already answered keep their own replies.
 */
export function relationOf(signals: string[], replies: string[], book: Entry[], fill: Entry[], isSerial: boolean): Entry[] {
  const dark = readBook(signals, replies, book).dark;
  const extra = isSerial ? filter(fill, ({ x }) => includes(dark, x)) : [];
  return sortEntries(signals, replies, [...book, ...extra]);
}

/** The replies of every signal, as the 3D lamp reads them. */
export const repliesBySignal = (signals: string[], replies: string[], relation: Entry[]) =>
  fromPairs(map(signals, (x) => [x, repliesOf(replies, relation, x)]));

/** The pairs lit so far: the lines of every signal that has flashed. */
export const litPairs = (relation: Entry[], asked: string[]) => filter(relation, ({ x }) => includes(asked, x));

export const toneOfExchange = (relation: Entry[], asked: string[], x: string): ExchangeTone =>
  match({ isAsked: includes(asked, x), n: size(filter(relation, { x })) })
    .with({ isAsked: false }, () => "idle" as const)
    .with({ n: 0 }, () => "dark" as const)
    .with({ n: 1 }, () => "answered" as const)
    .otherwise(() => "flicker" as const);
