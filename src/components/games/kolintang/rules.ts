import { constant, every, find, findIndex, range } from "lodash-es";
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
export const diagonal = ({ cards }: Book, index: number) => cards[index]?.[index] ?? 0;

/**
 * Position number of lane i. Lanes count from 0; Rio's cards always count
 * from 1 (a list is a function from ℤ⁺), positions from `start`: with ℕ,
 * card k is checked at position k − 1.
 */
export const positionOf = ({ start }: Book, index: number) => start + index;

/** A value the counter-card may hold at all (functions map into ℤ⁺). */
export const allowed = (mode: Mode, counterValue: number) => mode !== "fungsi" || counterValue >= 1;

/** Does value v of the counter-card beat diagonal value d? */
export const beats = (mode: Mode, diagonalValue: number, counterValue: number) =>
  allowed(mode, counterValue) && counterValue !== diagonalValue;

/** Cantor's choice for diagonal value d. */
export const cantor = (mode: Mode, diagonalValue: number) =>
  mode === "fungsi" ? diagonalValue + 1 : 1 - diagonalValue;

export const laneBeaten = (book: Book, counter: Counter, index: number) => {
  const counterValue = counter[index];
  return counterValue !== null && counterValue !== undefined && beats(book.mode, diagonal(book, index), counterValue);
};

/** The first lane whose card still stands (−1 when every card is beaten). */
export const openLane = (book: Book, counter: Counter) => {
  const isLaneOpen = (index: number) => !laneBeaten(book, counter, index);
  return findIndex(range(book.size), isLaneOpen);
};

export const allBeaten = (book: Book, counter: Counter) => {
  const isLaneBeaten = (index: number) => laneBeaten(book, counter, index);
  return every(range(book.size), isLaneBeaten);
};

const rotate = <Value>(xValues: Value[], shift: number) => {
  const normalizedShift = ((shift % xValues.length) + xValues.length) % xValues.length;
  return [...xValues.slice(normalizedShift), ...xValues.slice(0, normalizedShift)];
};

const otherwiseOneThenZero = () => [1, 0];

/** Values on the choice plaques at position p with diagonal value d (songs and sets: always 1, then 0). */
export const choiceValues = ({ mode, zero }: Book, diagonalValue: number, position: number) => {
  const whenFungsi = () =>
    rotate(zero ? [0, diagonalValue, diagonalValue + 1] : [diagonalValue, diagonalValue + 1], position);
  return match(mode).with("fungsi", whenFungsi).otherwise(otherwiseOneThenZero);
};

/** An answer plaque to "where does the counter-card surely differ from card k?". */
export type Answer =
  { readonly kind: "pos"; readonly position: number } | { readonly kind: "none" } | { readonly kind: "same" };

/** Is card k inside the window (so its beginning is on the table)? */
export const inWindow = ({ size }: Book, cardNumber: number) => cardNumber >= 1 && cardNumber <= size;

/** The visible beginning of card k: a window card, or Rio's bluff that copies the counter-card. */
export function rowOf(book: Book, counter: Counter, cardNumber: number, isBluff: boolean): Counter | null {
  if (isBluff) return counter;
  return inWindow(book, cardNumber) ? (book.cards[cardNumber - 1] ?? null) : null;
}

/**
 * The three plaques: the right position k, a wrong position (one where the
 * two visibly agree, or one we cannot see), and "none" (or "the same" for a
 * bluff). Every wrong plaque is truly wrong: it either agrees or is not sure.
 */
export function answersFor(book: Book, counter: Counter, cardNumber: number, isCurrentlyBluff: boolean): Answer[] {
  const { size, start } = book;
  const row = rowOf(book, counter, cardNumber, isCurrentlyBluff);
  const otherIndex = cardNumber - 1;
  const agreesWithCounter = (index: number) =>
    index !== otherIndex && !!row && row[index] !== null && row[index] === counter[index];
  const agree = row ? find(range(size), agreesWithCounter) : undefined;
  const whenHasRow = () => (agree !== undefined ? positionOf(book, agree) : start + size);
  const other = match(row).when(constant(row), whenHasRow).otherwise(constant(start));
  const last: Answer = isCurrentlyBluff ? { kind: "same" } : { kind: "none" };
  return rotate<Answer>(
    [{ kind: "pos", position: positionOf(book, otherIndex) }, { kind: "pos", position: other }, last],
    cardNumber
  );
}

/** Why a wrong position plaque is wrong: the two visibly agree there, or nobody can see it. */
export function wrongPosition(
  book: Book,
  counter: Counter,
  cardNumber: number,
  isBluff: boolean,
  position: number
): "agree" | "unknown" {
  const { start, size } = book;
  const row = rowOf(book, counter, cardNumber, isBluff);
  const index = position - start;
  return row && index >= 0 && index < size && row[index] === counter[index] ? "agree" : "unknown";
}

const fillUnknownCell = (cellValue: number | null) => cellValue ?? 0;

/** Rio slips the finished counter-card into his list as card number `at`; the cards below move down one. */
export function insertCard(book: Book, counter: Counter, at: number): Book {
  const { cards } = book;
  const index = Math.max(0, at - 1);
  const card = counter.map(fillUnknownCell);
  return { ...book, cards: [...cards.slice(0, index), card, ...cards.slice(index)] };
}

/** Stars from the blemish (mistakes plus wasted tokens). */
export const starsFor = (blemish: number, limits: [number, number] = [0, 2]) => {
  const isWithinThreeStars = () => blemish <= limits[0];
  const isWithinTwoStars = () => blemish <= limits[1];
  return match(blemish)
    .returnType<1 | 2 | 3>()
    .when(isWithinThreeStars, constant(3))
    .when(isWithinTwoStars, constant(2))
    .otherwise(constant(1));
};
