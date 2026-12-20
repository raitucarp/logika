import { last, map, maxBy, minBy, range, times } from "lodash-es";
import { compare, half, multiply, parse, rationalOf, sub, toNumber, type Rational } from "./rational";
import { testMid } from "./rules";
import { valueAt } from "./sequence";
import type { SessionState } from "./state";
import { fill, number, numberOf, styleOf } from "./text";
import { blank, hoverLine, ruler, texts, win, type HeightLine, type Picture, type Track } from "./picture-base";
import type { BisectStep, Labels, SettleStep } from "./types";

const hasX = (x: string | null): x is string => !!x;

/** The pictures of the turn-by-turn steps: settling a tuning, Stevin's digits and the two pegs of bisection. */
export function settle(labels: Labels, settleStep: SettleStep, state: SessionState): Picture {
  const { sequence } = settleStep;
  const { legendWitness, legendNoGate, legendGate, legendEpsilon } = labels;
  const [otherLow, otherHigh] = win(settleStep);
  const epsilon = parse(settleStep.epsilon);
  const readShownValue = (turn: number) => (turn < state.shown ? valueAt(sequence, turn) : null);
  const values = times(settleStep.turns, readShownValue);
  const tracks: Track[] = [{ shape: "ball", tone: "soga", values }];
  const readTailValue = (index: number) => valueAt(sequence, index);
  const tail = state.gate === null ? [] : map(range(state.gate + 1, state.shown), readTailValue);
  const low =
    minBy(tail, toNumber) ??
    (state.gate === null ? null : sub(valueAt(sequence, state.gate), half(epsilon, rationalOf(0))));
  const high = maxBy(tail, toNumber);
  const band =
    state.gate === null || !low
      ? null
      : {
          from: state.gate + 0.5,
          low: toNumber(low),
          high: toNumber(low) + toNumber(epsilon),
          isBad: !!high && compare(sub(high, low), epsilon) >= 0,
        };
  const otherWitness = state.witness;
  const witness = otherWitness
    ? fill(legendWitness, {
        m: otherWitness[0],
        n: otherWitness[1],
        a: number(labels, valueAt(sequence, otherWitness[0]), styleOf(settleStep)),
        b: number(labels, valueAt(sequence, otherWitness[1]), styleOf(settleStep)),
      })
    : null;
  const gate =
    state.gate === null ? legendNoGate : fill(legendGate, { l: state.gate, a: state.gate + 1, b: state.gate + 2 });
  const legend = [
    fill(legendEpsilon, { eps: number(labels, epsilon) }),
    gate,
    witness ?? hoverLine(labels, settleStep, state, tracks),
  ].filter(hasX);
  const isLitTurnBelowTurns = (litTurn: number) => litTurn < settleStep.turns;
  return {
    ...blank(settleStep, otherLow, otherHigh),
    ruler: ruler(labels, otherLow, otherHigh, styleOf(settleStep)),
    tracks,
    rowTop: texts(labels, settleStep, values),
    heard: state.shown,
    gate: state.gate,
    band,
    lit: otherWitness ? otherWitness.filter(isLitTurnBelowTurns) : [],
    litTone: "bad",
    legend,
  };
}

export function bisect(labels: Labels, bisectStep: BisectStep, state: SessionState): Picture {
  const { upperStart, lowerStart } = bisectStep;
  const { legendSquare, relation, legendTones, listSeparator, legendPegs, legendMet, legendMid, midLine, squareSlab } =
    labels;
  const [low, high] = win(bisectStep);
  const rational = last(state.upperPegs) ?? parse(upperStart);
  const currentRational = last(state.lowerPegs) ?? parse(lowerStart);
  const otherRational = half(rational, currentRational);
  const lastTurn = state.upperPegs.length - 1;
  const epsilon = parse(bisectStep.epsilon);
  const pad = (xValues: Rational[]) => {
    const readPegValue = (index: number) => xValues[index] ?? null;
    return times(bisectStep.turns, readPegValue);
  };
  const tracks: Track[] = [
    { shape: "down", tone: "soga", values: pad(state.upperPegs) },
    { shape: "up", tone: "nila", values: pad(state.lowerPegs) },
  ];
  const isMet = compare(sub(rational, currentRational), epsilon) < 0;
  const { set } = bisectStep;
  const createToneLine = (tone: string): HeightLine => ({
    value: toNumber(parse(tone)),
    tone: "sage",
    text: numberOf(labels, tone),
  });
  const tones = set.kind === "tones" ? map(set.tones, createToneLine) : [];
  const currentTest = testMid(set, otherRational);
  const readNumber = (tone: string) => numberOf(labels, tone);
  const test =
    set.kind === "sq"
      ? fill(legendSquare, {
          a: number(labels, otherRational),
          sq: number(labels, multiply(otherRational, otherRational)),
          rel: currentTest.isAllBelow ? relation.greater : relation.less,
          r: set.radicand,
        })
      : fill(legendTones, { list: map(set.tones, readNumber).join(listSeparator) });
  const midLines: HeightLine[] = isMet ? [] : [{ value: toNumber(otherRational), tone: "gold", text: midLine }];
  const legend = [
    fill(legendPegs, { f: number(labels, rational), g: number(labels, currentRational) }),
    isMet ? legendMet : fill(legendMid, { v: number(labels, otherRational) }),
    test,
  ];
  return {
    ...blank(bisectStep, low, high),
    ruler: ruler(labels, low, high, styleOf(bisectStep)),
    tracks,
    rowTop: texts(labels, bisectStep, tracks[0].values),
    rowBottom: texts(labels, bisectStep, tracks[1].values),
    heard: Math.min(lastTurn + 1, bisectStep.turns),
    band: {
      from: Math.min(lastTurn, bisectStep.turns - 1) - 0.5,
      low: toNumber(currentRational),
      high: toNumber(currentRational) + toNumber(epsilon),
      isBad: !isMet,
    },
    lines: [...tones, ...midLines],
    slab: set.kind === "sq" ? { high: Math.sqrt(set.radicand), text: fill(squareSlab, { r: set.radicand }) } : null,
    lit: lastTurn < bisectStep.turns ? [lastTurn] : [],
    legend,
  };
}
