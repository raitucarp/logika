import { match } from "ts-pattern";
import { allowed, beats, diagonal, inWindow, wrongPosition, type Answer, type Counter } from "./rules";
import type { Option } from "./state";
import type { Book, Labels, Mode, TanyaStep } from "./types";
import { constant } from "lodash-es";
import { fill, positionText, valueWord } from "./card-text";
import type { WhenAnswerInput, WhenPositionAnswerInput, WhenValueInput } from "./text-types";
import { laneVariables } from "./sign-text";

/**
 * Turns the duel into in-world Unicode text and teaching messages. Lane i
 * pits card number i + 1 against position start + i.
 */


/** Why value v in lane i against the card's value d wins the lane, copies it, or is not allowed. */
export function playText(labels: Labels, book: Book, index: number, diagonalValue: number, counterValue: number) {
  const { mode } = book;
  const words = labels.modes[mode];
  const variables = laneVariables(labels, book, index, diagonalValue, counterValue);
  if (beats(mode, diagonalValue, counterValue)) return { isOk: true, text: fill(words.good, variables) };
  return { isOk: false, text: fill(allowed(mode, counterValue) ? words.same : words.zero, variables) };
}

export const answerLabel = (labels: Labels, mode: Mode, answer: Answer) => {
  const whenPositionAnswer = ({ position }: WhenPositionAnswerInput) => positionText(labels, mode, position);
  return match(answer)
    .with({ kind: "pos" }, whenPositionAnswer)
    .with({ kind: "none" }, constant(labels.optNone))
    .with({ kind: "same" }, constant(labels.optSame))
    .exhaustive();
};

/** The text on a plaque. `p` is the position the values are for. */
export function optionText(labels: Labels, book: Book, option: Option, position: number) {
  const { mode } = book;
  const words = labels.modes[mode];
  const whenValue = ({ value }: WhenValueInput) =>
    mode === "fungsi"
      ? fill(words.num, { v: value, p: position, counter: words.counter })
      : fill(value === 1 ? words.on : words.off, { p: position });
  const whenAnswer = ({ answer }: WhenAnswerInput) => answerLabel(labels, mode, answer);
  return match(option)
    .with({ kind: "value" }, whenValue)
    .with({ kind: "answer" }, whenAnswer)
    .with({ kind: "done" }, constant(labels.optDone))
    .exhaustive();
}

/** Is the answer right, and why (Rio asked about card k). */
export function answerText(labels: Labels, book: Book, counter: Counter, step: TanyaStep, answer: Answer) {
  const { mode, size, start } = book;
  const index = step.cardNumber - 1;
  const isBluff = !!step.bluff;
  const variables = { ...laneVariables(labels, book, index, 0, 0), n: size };
  const right = (): string => {
    if (isBluff || !inWindow(book, step.cardNumber)) return fill(labels.tanyaFar, variables);
    return fill(labels.tanyaOk, {
      ...variables,
      why: playText(labels, book, index, diagonal(book, index), counter[index] ?? 0).text,
    });
  };
  const whenPositionJudged = ({ position }: WhenPositionAnswerInput) => {
    if (position === variables.p) return { isOk: true, text: right() };
    const at = {
      ...variables,
      at: positionText(labels, mode, position),
      v: valueWord(labels, mode, counter[position - start] ?? 0, position),
    };
    return {
      isOk: false,
      text: fill(
        wrongPosition(book, counter, step.cardNumber, isBluff, position) === "agree"
          ? labels.tanyaAgree
          : labels.tanyaUnknown,
        at
      ),
    };
  };
  const whenNone = () => ({ isOk: false, text: fill(labels.tanyaNone, variables) });
  const whenSame = () => ({ isOk: false, text: fill(labels.tanyaSame, variables) });
  return match(answer)
    .with({ kind: "pos" }, whenPositionJudged)
    .with({ kind: "none" }, whenNone)
    .with({ kind: "same" }, whenSame)
    .exhaustive();
}
