import { flatMap, map, range, take } from "lodash-es";
import { match } from "ts-pattern";
import { parse, type Rational } from "./rational";
import { bisectTurn, candidate, rightDigit } from "./rules";
import { witness } from "./sequence";
import { createState, stepStart, type SessionState } from "./state";
import { stringsOf } from "./text";
import type {
  BisectStep,
  DigitsStep,
  Specification,
  Step,
  SettleStep,
  PairStep,
  OtherString,
  MixStep,
  SignStep,
} from "./types";

interface CreateBisectSampleInput {
  upperPegs: Rational[];
  lowerPegs: Rational[];
}

/**
 * Sample states of each step, the widest things it may show (every turn
 * hovered, every string chosen, the whole bisection run, every digit), so
 * the layout can reserve room for any text before play begins.
 */

/** The pegs after each correct test of a bisection, as prefixes. */
export function bisectRun(bisectStep: BisectStep, tests: number) {
  const { set, upperStart, lowerStart } = bisectStep;
  const run = (
    upperPegs: Rational[],
    lowerPegs: Rational[],
    testCount: number
  ): { upperPegs: Rational[]; lowerPegs: Rational[] }[] => {
    if (testCount >= tests) return [{ upperPegs, lowerPegs }];
    const turnResult = bisectTurn(set, upperPegs[upperPegs.length - 1], lowerPegs[lowerPegs.length - 1]);
    return [
      { upperPegs, lowerPegs },
      ...run([...upperPegs, turnResult.upperPeg], [...lowerPegs, turnResult.lowerPeg], testCount + 1),
    ];
  };
  return run([parse(upperStart)], [parse(lowerStart)], 0);
}

/** Stevin's marks after each digit, as prefixes. */
function digitRun(digitsStep: DigitsStep, base: Rational[]) {
  const { count, radicand } = digitsStep;
  const run = (locked: Rational[], digitPlace: number): Rational[][] => {
    if (digitPlace > count) return [locked];
    const rational = locked[locked.length - 1];
    return [
      locked,
      ...run([...locked, candidate(rational, rightDigit(rational, digitPlace, radicand), digitPlace)], digitPlace + 1),
    ];
  };
  return run(base, 1);
}

export function samplesOf(specification: Specification, step: Step): SessionState[] {
  const base: SessionState = { ...createState(specification), ...stepStart(step) };
  const hovers = (state: Partial<SessionState>) => {
    const createHover = (turn: number) => ({ ...base, ...state, hover: { turn } });
    return map(range(step.turns), createHover);
  };
  const ids = map(stringsOf(step), "id");
  const whenSettle = (step: SettleStep) => {
    const createGateSample = (turn: number) => ({
      ...base,
      shown: step.turns,
      gate: turn,
      witness: witness(step.sequence, parse(step.epsilon), turn),
    });
    return [...hovers({ shown: step.turns, gate: step.turns - 2 }), ...map(range(step.turns - 1), createGateSample)];
  };
  const whenDigits = (digitsStep: DigitsStep) => {
    const listDigitSamples = (locked: Rational[]) => {
      const createDigitSample = (digit: number) => ({
        ...base,
        locked,
        candidateDigit: digit,
        strikes: [
          { digit, isLow: digit === 0 },
          { digit: 9 - digit, isLow: digit !== 0 },
        ],
      });
      return map([0, 9], createDigitSample);
    };
    return flatMap(digitRun(digitsStep, base.locked), listDigitSamples);
  };
  const whenBisect = (bisectStep: BisectStep) => {
    const createBisectSample = ({ upperPegs, lowerPegs }: CreateBisectSampleInput) => ({
      ...base,
      upperPegs,
      lowerPegs,
    });
    return map(bisectRun(bisectStep, bisectStep.turns - 1), createBisectSample);
  };
  const whenPair = (pairStep: PairStep) => {
    const listPairSamples = ({ id }: OtherString, index: number) =>
      hovers({
        left: id,
        right: pairStep.right[index % pairStep.right.length].id,
        settled: take(ids, 2 * Math.min(pairStep.left.length, pairStep.right.length)),
      });
    return flatMap(pairStep.left, listPairSamples);
  };
  const whenMix = ({ strings }: MixStep) => {
    const listMixSamples = ({ id }: OtherString) => {
      const listPickSamples = (otherString: OtherString) =>
        id === otherString.id ? [] : hovers({ picks: [id, otherString.id] });
      return flatMap(strings, listPickSamples);
    };
    return flatMap(strings, listMixSamples);
  };
  const whenSign = ({ strings }: SignStep) => {
    const listSignSamples = (index: number) => hovers({ settled: take(ids, index) });
    return flatMap(range(strings.length), listSignSamples);
  };
  const whenOrder = () => hovers({ settled: ids });
  return match(step)
    .with({ kind: "settle" }, whenSettle)
    .with({ kind: "digits" }, whenDigits)
    .with({ kind: "bisect" }, whenBisect)
    .with({ kind: "pair" }, whenPair)
    .with({ kind: "mix" }, whenMix)
    .with({ kind: "sign" }, whenSign)
    .with({ kind: "order" }, whenOrder)
    .exhaustive();
}
