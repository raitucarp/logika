import { last, map, maxBy, minBy, range, takeRight, times } from "lodash-es";
import { match, P } from "ts-pattern";
import { cmp, half, mul, parse, q, sub, toNum, type Q } from "./rat";
import { candidate, testMid } from "./rules";
import { valueAt } from "./seq";
import type { SessionState } from "./state";
import { fill, num, numOf, styleOf } from "./text";
import { blank, hoverLine, ruler, texts, win, type HLine, type Picture, type Track } from "./picture-base";
import { stringsPicture } from "./picture-strings";
import type { BisectStep, DigitsStep, Labels, SettleStep, Step } from "./types";

/** The pictures of the turn-by-turn steps: settling a tuning, Stevin's digits and the two pegs of bisection. */

function settle(labels: Labels, settleStep: SettleStep, state: SessionState): Picture {
  const { seq } = settleStep;
  const { legendWitness, legendNoGate, legendGate, legendEps } = labels;
  const [lo, hi] = win(settleStep);
  const eps = parse(settleStep.eps);
  const vals = times(settleStep.turns, (turn) => (turn < state.shown ? valueAt(seq, turn) : null));
  const tracks: Track[] = [{ shape: "ball", tone: "soga", values: vals }];
  const tail = state.gate === null ? [] : map(range(state.gate + 1, state.shown), (n) => valueAt(seq, n));
  const low = minBy(tail, toNum) ?? (state.gate === null ? null : sub(valueAt(seq, state.gate), half(eps, q(0))));
  const high = maxBy(tail, toNum);
  const band = state.gate === null || !low ? null : { from: state.gate + 0.5, lo: toNum(low), hi: toNum(low) + toNum(eps), isBad: !!high && cmp(sub(high, low), eps) >= 0 };
  const w = state.witness;
  const witness = w ? fill(legendWitness, { m: w[0], n: w[1], a: num(labels, valueAt(seq, w[0]), styleOf(settleStep)), b: num(labels, valueAt(seq, w[1]), styleOf(settleStep)) }) : null;
  const gate = state.gate === null ? legendNoGate : fill(legendGate, { l: state.gate, a: state.gate + 1, b: state.gate + 2 });
  const legend = [fill(legendEps, { eps: num(labels, eps) }), gate, witness ?? hoverLine(labels, settleStep, state, tracks)].filter((x): x is string => !!x);
  return { ...blank(settleStep, lo, hi), ruler: ruler(labels, lo, hi, styleOf(settleStep)), tracks, rowTop: texts(labels, settleStep, vals), heard: state.shown, gate: state.gate, band, lit: w ? w.filter((n) => n < settleStep.turns) : [], litTone: "bad", legend };
}

/** The window of the digit being found: [x, x + 10^(1−k)], a little padded. */
export function digitWindow(digitsStep: DigitsStep, state: SessionState): [number, number] {
  const k = Math.min(state.locked.length, digitsStep.count);
  const x = toNum(state.locked[k - 1] ?? state.locked[0] ?? q(1));
  const width = 10 ** (1 - k);
  return [x - width * 0.06, x + width * 1.02];
}

function digits(labels: Labels, digitsStep: DigitsStep, state: SessionState): Picture {
  const { count, r } = digitsStep;
  const { legendStrike, rel, legendDigitsDone, legendDigit } = labels;
  const [lo, hi] = digitWindow(digitsStep, state);
  const k = state.locked.length;
  const rational = last(state.locked) ?? q(1);
  const cand = state.cand === null || k > count ? null : candidate(rational, state.cand, k);
  const tracks: Track[] = [
    { shape: "ball", tone: "soga", values: times(digitsStep.turns, (turn) => state.locked[turn] ?? null) },
    { shape: "gem", tone: last(state.strikes)?.isLow === false ? "soga" : "sage", values: times(digitsStep.turns, (turn) => (turn === k ? cand : null)) },
  ];
  const strike = (d: number, isLow: boolean) => {
    const currentRational = candidate(rational, d, k);
    return fill(legendStrike, { c: num(labels, currentRational, "dec"), sq: num(labels, mul(currentRational, currentRational), "dec"), rel: isLow ? rel.lt : rel.gt, r });
  };
  const head = k > count ? fill(legendDigitsDone, { x: num(labels, rational, "dec") }) : fill(legendDigit, { k, x: num(labels, rational, "dec") });
  const legend = [head, ...map(takeRight(state.strikes, 3), ({ d, isLow }) => strike(d, isLow))];
  return { ...blank(digitsStep, lo, hi), ruler: ruler(labels, lo, hi, "dec"), tracks, rowTop: texts(labels, digitsStep, tracks[0].values), heard: Math.min(k + 1, digitsStep.turns), lit: k <= count ? [k] : [], legend };
}

function bisect(labels: Labels, bisectStep: BisectStep, state: SessionState): Picture {
  const { p, q } = bisectStep;
  const { legendSq, rel, legendTones, listSep, legendPegs, legendMet, legendMid, midLine, sqSlab } = labels;
  const [lo, hi] = win(bisectStep);
  const rational = last(state.f) ?? parse(p);
  const currentRational = last(state.g) ?? parse(q);
  const otherRational = half(rational, currentRational);
  const n = state.f.length - 1;
  const eps = parse(bisectStep.eps);
  const pad = (xs: Q[]) => times(bisectStep.turns, (index) => xs[index] ?? null);
  const tracks: Track[] = [{ shape: "down", tone: "soga", values: pad(state.f) }, { shape: "up", tone: "nila", values: pad(state.g) }];
  const isMet = cmp(sub(rational, currentRational), eps) < 0;
  const { set } = bisectStep;
  const tones = set.kind === "tones" ? map(set.tones, (tone): HLine => ({ value: toNum(parse(tone)), tone: "sage", text: numOf(labels, tone) })) : [];
  const currentTest = testMid(set, otherRational);
  const test = set.kind === "sq"
    ? fill(legendSq, { a: num(labels, otherRational), sq: num(labels, mul(otherRational, otherRational)), rel: currentTest.isAllBelow ? rel.gt : rel.lt, r: set.r })
    : fill(legendTones, { list: map(set.tones, (tone) => numOf(labels, tone)).join(listSep) });
  const midLines: HLine[] = isMet ? [] : [{ value: toNum(otherRational), tone: "gold", text: midLine }];
  const legend = [fill(legendPegs, { f: num(labels, rational), g: num(labels, currentRational) }), isMet ? legendMet : fill(legendMid, { v: num(labels, otherRational) }), test];
  return {
    ...blank(bisectStep, lo, hi), ruler: ruler(labels, lo, hi, styleOf(bisectStep)), tracks, rowTop: texts(labels, bisectStep, tracks[0].values), rowBottom: texts(labels, bisectStep, tracks[1].values),
    heard: Math.min(n + 1, bisectStep.turns), band: { from: Math.min(n, bisectStep.turns - 1) - 0.5, lo: toNum(currentRational), hi: toNum(currentRational) + toNum(eps), isBad: !isMet },
    lines: [...tones, ...midLines],
    slab: set.kind === "sq" ? { hi: Math.sqrt(set.r), text: fill(sqSlab, { r: set.r }) } : null,
    lit: n < bisectStep.turns ? [n] : [], legend,
  };
}

export function pictureOf(labels: Labels, step: Step, state: SessionState): Picture {
  const pic = pictureBy(labels, step, state);
  const marks = map(step.marks ?? [], ({ at, text }): HLine => ({ value: toNum(parse(at)), tone: "ink", text }));
  return { ...pic, lines: [...marks, ...pic.lines] };
}

function pictureBy(labels: Labels, step: Step, state: SessionState): Picture {
  return match(step)
    .with({ kind: "settle" }, (s) => settle(labels, s, state))
    .with({ kind: "digits" }, (digitsStep) => digits(labels, digitsStep, state))
    .with({ kind: "bisect" }, (bisectStep) => bisect(labels, bisectStep, state))
    .with({ kind: P.union("pair", "mix", "sign", "order") }, (s) => stringsPicture(labels, s, state, win(s)))
    .exhaustive();
}
