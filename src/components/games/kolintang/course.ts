import { map, range } from "lodash-es";
import { cantor, diagonal, insertCard, type Counter } from "./rules";
import type { Book, Specification, Step } from "./types";

/**
 * The course of a level played by Cantor's rule (pure): the songbook in
 * force at every step, following book switches and the cards Rio slips in.
 * The layout measures texts with it, and the scratch solver replays it.
 */

/** The counter-card Cantor's rule composes against a book: the opposite of the diagonal. */
export const cantorCounter = (book: Book): Counter => {
  const flipDiagonalValue = (index: number) => cantor(book.mode, diagonal(book, index));
  return map(range(book.size), flipDiagonalValue);
};

/** The book each step is played on (a `tambah` step shows the book after the insertion). */
export function booksByStep(specification: Specification): Book[] {
  const walk = (steps: Step[], book: Book): Book[] => {
    if (steps.length === 0) return [];
    const [step, ...rest] = steps;
    const here = step.book ?? book;
    const after = step.kind === "tambah" ? insertCard(here, cantorCounter(here), step.at) : here;
    return [after, ...walk(rest, after)];
  };
  return walk(specification.steps, specification.book);
}
