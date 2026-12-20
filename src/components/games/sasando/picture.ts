import { last, map, takeRight, times } from "lodash-es";
import { match, P } from "ts-pattern";
import { multiply, parse, rationalOf, toNumber } from "./rational";
import { candidate } from "./rules";
import type { SessionState, Strike } from "./state";
import { fill, number } from "./text";
import { blank, ruler, texts, win, type HeightLine, type Picture, type Track } from "./picture-base";
import { stringsPicture } from "./picture-strings";
import type { BisectStep, DigitsStep, Labels, SettleStep, Step, PairStep, MixStep, SignStep, OrderStep } from "./types";
import { bisect, settle } from "./picture-helpers";

interface CreateMarkLineInput {
  at: string;
  text: string;
}

/** The window of the digit being found: [x, x + 10^(1−k)], a little padded. */
export function digitWindow(digitsStep: DigitsStep, state: SessionState): [number, number] {
  const digitPlace = Math.min(state.locked.length, digitsStep.count);
  const x = toNumber(state.locked[digitPlace - 1] ?? state.locked[0] ?? rationalOf(1));
  const width = 10 ** (1 - digitPlace);
  return [x - width * 0.06, x + width * 1.02];
}

function digits(labels: Labels, digitsStep: DigitsStep, state: SessionState): Picture {
  const { count, radicand } = digitsStep;
  const { legendStrike, relation, legendDigitsDone, legendDigit } = labels;
  const [low, high] = digitWindow(digitsStep, state);
  const length = state.locked.length;
  const rational = last(state.locked) ?? rationalOf(1);
  const otherCandidate =
    state.candidateDigit === null || length > count ? null : candidate(rational, state.candidateDigit, length);
  const readLockedValue = (turn: number) => state.locked[turn] ?? null;
  const readCandidateValue = (turn: number) => (turn === length ? otherCandidate : null);
  const tracks: Track[] = [
    { shape: "ball", tone: "soga", values: times(digitsStep.turns, readLockedValue) },
    {
      shape: "gem",
      tone: last(state.strikes)?.isLow === false ? "soga" : "sage",
      values: times(digitsStep.turns, readCandidateValue),
    },
  ];
  const strike = (digit: number, isLow: boolean) => {
    const currentRational = candidate(rational, digit, length);
    return fill(legendStrike, {
      c: number(labels, currentRational, "dec"),
      sq: number(labels, multiply(currentRational, currentRational), "dec"),
      rel: isLow ? relation.less : relation.greater,
      r: radicand,
    });
  };
  const head =
    length > count
      ? fill(legendDigitsDone, { x: number(labels, rational, "dec") })
      : fill(legendDigit, { k: length, x: number(labels, rational, "dec") });
  const writeStrike = ({ digit, isLow }: Strike) => strike(digit, isLow);
  const legend = [head, ...map(takeRight(state.strikes, 3), writeStrike)];
  return {
    ...blank(digitsStep, low, high),
    ruler: ruler(labels, low, high, "dec"),
    tracks,
    rowTop: texts(labels, digitsStep, tracks[0].values),
    heard: Math.min(length + 1, digitsStep.turns),
    lit: length <= count ? [length] : [],
    legend,
  };
}

const createMarkLine = ({ at, text }: CreateMarkLineInput): HeightLine => ({
  value: toNumber(parse(at)),
  tone: "ink",
  text,
});

export function pictureOf(labels: Labels, step: Step, state: SessionState): Picture {
  const picture = pictureBy(labels, step, state);
  const marks = map(step.marks ?? [], createMarkLine);
  return { ...picture, lines: [...marks, ...picture.lines] };
}

function pictureBy(labels: Labels, step: Step, state: SessionState): Picture {
  const whenSettle = (step: SettleStep) => settle(labels, step, state);
  const whenDigits = (digitsStep: DigitsStep) => digits(labels, digitsStep, state);
  const whenBisect = (bisectStep: BisectStep) => bisect(labels, bisectStep, state);
  const whenPairOrMixOrSignOrOrder = (stringsStep: PairStep | MixStep | SignStep | OrderStep) =>
    stringsPicture(labels, stringsStep, state, win(stringsStep));
  return match(step)
    .with({ kind: "settle" }, whenSettle)
    .with({ kind: "digits" }, whenDigits)
    .with({ kind: "bisect" }, whenBisect)
    .with({ kind: P.union("pair", "mix", "sign", "order") }, whenPairOrMixOrSignOrOrder)
    .exhaustive();
}
