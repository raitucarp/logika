import { filter, find, map, size } from "lodash-es";
import { valueOf, type Entry } from "./ptl-book-math";

/** One reply y of B read backwards: the signals that get it, and g(y) when that signal is unique. */
export interface ReverseRow {
  y: string;
  xs: string[];
  g: string | null;
}

/** g(y) = the unique x with f(x) = y; otherwise g(y)↑ (no such x, or several). */
export const buildReverse = (signals: string[], replies: string[], entries: Entry[]): ReverseRow[] =>
  map(replies, (y) => {
    const xs = filter(signals, (x) => valueOf(entries, x) === y);
    return { y, xs, g: size(xs) === 1 ? xs[0] : null };
  });

export const gAt = (rows: ReverseRow[], y: string) => find(rows, { y })?.g ?? null;

/** Claim 1, one x of dom f at a time: does g(f(x)) give x back? */
export const claimOne = (dom: string[], entries: Entry[], rows: ReverseRow[]) =>
  map(dom, (x) => {
    const y = valueOf(entries, x) ?? "";
    return { x, y, back: gAt(rows, y), ok: gAt(rows, y) === x };
  });

/** Claim 2, one y of ran f at a time: does f(g(y)) give y back? */
export const claimTwo = (rows: ReverseRow[], entries: Entry[]) =>
  map(
    filter(rows, (r) => size(r.xs) > 0),
    (r) => ({ y: r.y, xs: r.xs, ok: r.g !== null && valueOf(entries, r.g) === r.y })
  );

/** The first reply shared by two signals or more (the witness that f is not injective), if any. */
export const shareWitness = (rows: ReverseRow[]) => find(rows, (r) => size(r.xs) > 1) ?? null;
