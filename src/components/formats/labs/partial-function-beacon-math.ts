import { filter, fromPairs, includes, map, size } from "lodash-es";
import { match } from "ts-pattern";
import { readBook, repliesOf, sortEntries, type Entry } from "./partial-function-book-math";

/** How a boat's exchange went: not asked yet, answered, left dark, or the lamp flickered between two replies. */
export type ExchangeTone = "idle" | "answered" | "dark" | "flicker";

/**
 * The relation in the lighthouse: the book's lines, plus (when "serial" is on) the extra lines that give
 * every signal the book leaves dark a reply. Signals already answered keep their own replies.
 */
export function relationOf(
  signals: string[],
  replies: string[],
  book: Entry[],
  fill: Entry[],
  isSerial: boolean
): Entry[] {
  const dark = readBook(signals, replies, book).dark;
  const isInDark = ({ x }: Entry) => includes(dark, x);
  const extra = isSerial ? filter(fill, isInDark) : [];
  return sortEntries(signals, replies, [...book, ...extra]);
}

/** The replies of every signal, as the 3D lamp reads them. */
export const repliesBySignal = (signals: string[], replies: string[], relation: Entry[]) => {
  const toSignalReplies = (x: string): [string, string[]] => [x, repliesOf(replies, relation, x)];
  return fromPairs(map(signals, toSignalReplies));
};

/** The pairs lit so far: the lines of every signal that has flashed. */
export const litPairs = (relation: Entry[], asked: string[]) => {
  const isInAsked = ({ x }: Entry) => includes(asked, x);
  return filter(relation, isInAsked);
};

const whenNotAsked = () => "idle" as const;
const whenNoReply = () => "dark" as const;
const whenOneReply = () => "answered" as const;
const otherwiseFlicker = () => "flicker" as const;

export const toneOfExchange = (relation: Entry[], asked: string[], x: string): ExchangeTone =>
  match({ isAsked: includes(asked, x), n: size(filter(relation, { x })) })
    .with({ isAsked: false }, whenNotAsked)
    .with({ n: 0 }, whenNoReply)
    .with({ n: 1 }, whenOneReply)
    .otherwise(otherwiseFlicker);
