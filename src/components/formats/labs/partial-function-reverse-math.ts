import { filter, find, map, size } from "lodash-es";
import { valueOf, type Entry } from "./partial-function-book-math";

/** One reply y of B read backwards: the signals that get it, and g(y) when that signal is unique. */
export interface ReverseRow {
  readonly y: string;
  readonly signals: string[];
  readonly reverseSignal: string | null;
}

/** g(y) = the unique x with f(x) = y; otherwise g(y)↑ (no such x, or several). */
export const buildReverse = (signals: string[], replies: string[], entries: Entry[]): ReverseRow[] => {
  const reverseReply = (y: string) => {
    const isSentToReply = (x: string) => valueOf(entries, x) === y;
    const xValues = filter(signals, isSentToReply);
    return { y, signals: xValues, reverseSignal: size(xValues) === 1 ? xValues[0] : null };
  };
  return map(replies, reverseReply);
};

export const reverseSignalAt = (rows: ReverseRow[], y: string) => find(rows, { y })?.reverseSignal ?? null;

/** Claim 1, one x of dom f at a time: does g(f(x)) give x back? */
export const claimOne = (domain: string[], entries: Entry[], rows: ReverseRow[]) => {
  const checkSignalReturn = (x: string) => {
    const y = valueOf(entries, x) ?? "";
    return { x, y, back: reverseSignalAt(rows, y), isOk: reverseSignalAt(rows, y) === x };
  };
  return map(domain, checkSignalReturn);
};

const isSizeAboveZero = ({ signals }: ReverseRow) => size(signals) > 0;

/** Claim 2, one y of ran f at a time: does f(g(y)) give y back? */
export const claimTwo = (rows: ReverseRow[], entries: Entry[]) => {
  const checkReplyReturn = ({ y, signals, reverseSignal }: ReverseRow) => ({
    y,
    xValues: signals,
    isOk: reverseSignal !== null && valueOf(entries, reverseSignal) === y,
  });
  return map(filter(rows, isSizeAboveZero), checkReplyReturn);
};

const isSizeAboveOne = ({ signals }: ReverseRow) => size(signals) > 1;

/** The first reply shared by two signals or more (the witness that f is not injective), if any. */
export const shareWitness = (rows: ReverseRow[]) => find(rows, isSizeAboveOne) ?? null;
