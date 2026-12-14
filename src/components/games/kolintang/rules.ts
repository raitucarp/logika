import { every, find, findIndex, range } from "lodash-es";
import { match } from "ts-pattern";
import type { Book, Mode } from "./types";

/**
 * Pure rules of the diagonal duel. Lane n pits beat n of the counter-card
 * against beat n of card n (the diagonal of the array); the counter-card
 * beats card n there when the two values differ. Cantor's rule picks the
 * opposite of the diagonal: 1 − s_n(n) for songs and sets of beats,
 * f_n(n) + 1 for functions ℤ⁺ → ℤ⁺. A value of a function must stay a
 * positive integer, so 0 never beats anything.
 */

export type Counter = (number | null)[];

/** The diagonal value of lane i (card i at its own position). */
export const diag = (book: Book, i: number) => book.cards[i]?.[i] ?? 0;

/**
 * Position number of lane i. Lanes count from 0; Rio's cards always count
 * from 1 (a list is a function from ℤ⁺), positions from `start`: with ℕ,
 * card k is checked at position k − 1.
 */
export const posOf = (book: Book, i: number) => book.start + i;

/** A value the counter-card may hold at all (functions map into ℤ⁺). */
export const allowed = (mode: Mode, v: number) => mode !== "fungsi" || v >= 1;

/** Does value v of the counter-card beat diagonal value d? */
export const beats = (mode: Mode, d: number, v: number) => allowed(mode, v) && v !== d;

/** Cantor's choice for diagonal value d. */
export const cantor = (mode: Mode, d: number) => (mode === "fungsi" ? d + 1 : 1 - d);

export const laneBeaten = (book: Book, counter: Counter, i: number) => {
  const v = counter[i];
  return v !== null && v !== undefined && beats(book.mode, diag(book, i), v);
};

/** The first lane whose card still stands (−1 when every card is beaten). */
export const openLane = (book: Book, counter: Counter) => findIndex(range(book.size), (i) => !laneBeaten(book, counter, i));

export const allBeaten = (book: Book, counter: Counter) => every(range(book.size), (i) => laneBeaten(book, counter, i));

const rotate = <T>(xs: T[], n: number) => {
  const r = ((n % xs.length) + xs.length) % xs.length;
  return [...xs.slice(r), ...xs.slice(0, r)];
};

/** Values on the choice plaques at position p with diagonal value d (songs and sets: always 1, then 0). */
export const choiceValues = (book: Book, d: number, p: number) =>
  match(book.mode)
    .with("fungsi", () => rotate(book.zero ? [0, d, d + 1] : [d, d + 1], p))
    .otherwise(() => [1, 0]);

/** An answer plaque to "where does the counter-card surely differ from card k?". */
export type Answer = { kind: "pos"; p: number } | { kind: "none" } | { kind: "same" };

/** Is card k inside the window (so its beginning is on the table)? */
export const inWindow = (book: Book, k: number) => k >= 1 && k <= book.size;

/** The visible beginning of card k: a window card, or Rio's bluff that copies the counter-card. */
export function rowOf(book: Book, counter: Counter, k: number, bluff: boolean): Counter | null {
  if (bluff) return counter;
  return inWindow(book, k) ? (book.cards[k - 1] ?? null) : null;
}

/**
 * The three plaques: the right position k, a wrong position (one where the
 * two visibly agree, or one we cannot see), and "none" (or "the same" for a
 * bluff). Every wrong plaque is truly wrong: it either agrees or is not sure.
 */
export function answersFor(book: Book, counter: Counter, k: number, bluff: boolean): Answer[] {
  const row = rowOf(book, counter, k, bluff);
  const i = k - 1;
  const agree = row ? find(range(book.size), (j) => j !== i && row[j] !== null && row[j] === counter[j]) : undefined;
  const other = row ? (agree !== undefined ? posOf(book, agree) : book.start + book.size) : book.start;
  const last: Answer = bluff ? { kind: "same" } : { kind: "none" };
  return rotate<Answer>([{ kind: "pos", p: posOf(book, i) }, { kind: "pos", p: other }, last], k);
}

/** Why a wrong position plaque is wrong: the two visibly agree there, or nobody can see it. */
export function wrongPos(book: Book, counter: Counter, k: number, bluff: boolean, p: number): "agree" | "unknown" {
  const row = rowOf(book, counter, k, bluff);
  const j = p - book.start;
  return row && j >= 0 && j < book.size && row[j] === counter[j] ? "agree" : "unknown";
}

/** Rio slips the finished counter-card into his list as card number `at`; the cards below move down one. */
export function insertCard(book: Book, counter: Counter, at: number): Book {
  const idx = Math.max(0, at - 1);
  const card = counter.map((v) => v ?? 0);
  return { ...book, cards: [...book.cards.slice(0, idx), card, ...book.cards.slice(idx)] };
}

/** Stars from the blemish (mistakes plus wasted tokens). */
export const starsFor = (blemish: number, limits: [number, number] = [0, 2]): 1 | 2 | 3 =>
  blemish <= limits[0] ? 3 : blemish <= limits[1] ? 2 : 1;
