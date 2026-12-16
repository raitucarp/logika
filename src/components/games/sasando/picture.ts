import { last, map, maxBy, minBy, range, takeRight, times } from "lodash-es";
import { match, P } from "ts-pattern";
import { cmp, half, mul, parse, q, sub, toNum, type Q } from "./rat";
import { candidate, testMid } from "./rules";
import { valueAt } from "./seq";
import type { SessionState } from "./state";
import { fill, num, numOf, styleOf } from "./text";
import { blank, hoverLine, ruler, texts, win, type Picture, type Tone, type Track } from "./picture-base";
import { stringsPicture } from "./picture-strings";
import type { BisectStep, DigitsStep, Labels, SettleStep, Step } from "./types";

/** The pictures of the turn-by-turn steps: settling a tuning, Stevin's digits and the two pegs of bisection. */

function settle(labels: Labels, s: SettleStep, st: SessionState): Picture {
  const [lo, hi] = win(s);
  const eps = parse(s.eps);
  const vals = times(s.turns, (n) => (n < st.shown ? valueAt(s.seq, n) : null));
  const tracks: Track[] = [{ shape: "ball", tone: "soga", values: vals }];
  const tail = st.gate === null ? [] : map(range(st.gate + 1, st.shown), (n) => valueAt(s.seq, n));
  const low = minBy(tail, toNum) ?? (st.gate === null ? null : sub(valueAt(s.seq, st.gate), half(eps, q(0))));
  const high = maxBy(tail, toNum);
  const band = st.gate === null || !low ? null : { from: st.gate + 0.5, lo: toNum(low), hi: toNum(low) + toNum(eps), bad: !!high && cmp(sub(high, low), eps) >= 0 };
  const w = st.witness;
  const witness = w ? fill(labels.legendWitness, { m: w[0], n: w[1], a: num(labels, valueAt(s.seq, w[0]), styleOf(s)), b: num(labels, valueAt(s.seq, w[1]), styleOf(s)) }) : null;
  const gate = st.gate === null ? labels.legendNoGate : fill(labels.legendGate, { l: st.gate, a: st.gate + 1, b: st.gate + 2 });
  const legend = [fill(labels.legendEps, { eps: num(labels, eps) }), gate, witness ?? hoverLine(labels, s, st, tracks)].filter((x): x is string => !!x);
  return { ...blank(s, lo, hi), ruler: ruler(labels, lo, hi, styleOf(s)), tracks, rowTop: texts(labels, s, vals), heard: st.shown, gate: st.gate, band, lit: w ? w.filter((n) => n < s.turns) : [], litTone: "bad", legend };
}

/** The window of the digit being found: [x, x + 10^(1−k)], a little padded. */
export function digitWindow(s: DigitsStep, st: SessionState): [number, number] {
  const k = Math.min(st.locked.length, s.count);
  const x = toNum(st.locked[k - 1] ?? st.locked[0] ?? q(1));
  const w = 10 ** (1 - k);
  return [x - w * 0.06, x + w * 1.02];
}

function digits(labels: Labels, s: DigitsStep, st: SessionState): Picture {
  const [lo, hi] = digitWindow(s, st);
  const k = st.locked.length;
  const x = last(st.locked) ?? q(1);
  const cand = st.cand === null || k > s.count ? null : candidate(x, st.cand, k);
  const tracks: Track[] = [
    { shape: "ball", tone: "soga", values: times(s.turns, (n) => st.locked[n] ?? null) },
    { shape: "gem", tone: last(st.strikes)?.low === false ? "soga" : "sage", values: times(s.turns, (n) => (n === k ? cand : null)) },
  ];
  const strike = (d: number, low: boolean) => {
    const c = candidate(x, d, k);
    return fill(labels.legendStrike, { c: num(labels, c, "dec"), sq: num(labels, mul(c, c), "dec"), rel: low ? labels.rel.lt : labels.rel.gt, r: s.r });
  };
  const head = k > s.count ? fill(labels.legendDigitsDone, { x: num(labels, x, "dec") }) : fill(labels.legendDigit, { k, x: num(labels, x, "dec") });
  const legend = [head, ...map(takeRight(st.strikes, 3), (t) => strike(t.d, t.low))];
  return { ...blank(s, lo, hi), ruler: ruler(labels, lo, hi, "dec"), tracks, rowTop: texts(labels, s, tracks[0].values), heard: Math.min(k + 1, s.turns), lit: k <= s.count ? [k] : [], legend };
}

function bisect(labels: Labels, s: BisectStep, st: SessionState): Picture {
  const [lo, hi] = win(s);
  const f = last(st.f) ?? parse(s.p);
  const g = last(st.g) ?? parse(s.q);
  const a = half(f, g);
  const n = st.f.length - 1;
  const eps = parse(s.eps);
  const pad = (xs: Q[]) => times(s.turns, (i) => xs[i] ?? null);
  const tracks: Track[] = [{ shape: "down", tone: "soga", values: pad(st.f) }, { shape: "up", tone: "nila", values: pad(st.g) }];
  const met = cmp(sub(f, g), eps) < 0;
  const set = s.set;
  const tones = set.kind === "tones" ? map(set.tones, (t) => ({ value: toNum(parse(t)), tone: "sage" as Tone, text: numOf(labels, t) })) : [];
  const t = testMid(set, a);
  const test = set.kind === "sq"
    ? fill(labels.legendSq, { a: num(labels, a), sq: num(labels, mul(a, a)), rel: t.allBelow ? labels.rel.gt : labels.rel.lt, r: set.r })
    : fill(labels.legendTones, { list: map(set.tones, (x) => numOf(labels, x)).join(labels.listSep) });
  const legend = [fill(labels.legendPegs, { f: num(labels, f), g: num(labels, g) }), met ? labels.legendMet : fill(labels.legendMid, { v: num(labels, a) }), test];
  return {
    ...blank(s, lo, hi), ruler: ruler(labels, lo, hi, styleOf(s)), tracks, rowTop: texts(labels, s, tracks[0].values), rowBottom: texts(labels, s, tracks[1].values),
    heard: Math.min(n + 1, s.turns), band: { from: Math.min(n, s.turns - 1) - 0.5, lo: toNum(g), hi: toNum(g) + toNum(eps), bad: !met },
    lines: [...tones, ...(met ? [] : [{ value: toNum(a), tone: "gold" as Tone, text: labels.midLine }])],
    slab: set.kind === "sq" ? { hi: Math.sqrt(set.r), text: fill(labels.sqSlab, { r: set.r }) } : null,
    lit: n < s.turns ? [n] : [], legend,
  };
}

export function pictureOf(labels: Labels, step: Step, st: SessionState): Picture {
  const pic = pictureBy(labels, step, st);
  const marks = map(step.marks ?? [], (m) => ({ value: toNum(parse(m.at)), tone: "ink" as Tone, text: m.text }));
  return { ...pic, lines: [...marks, ...pic.lines] };
}

function pictureBy(labels: Labels, step: Step, st: SessionState): Picture {
  return match(step)
    .with({ kind: "settle" }, (s) => settle(labels, s, st))
    .with({ kind: "digits" }, (s) => digits(labels, s, st))
    .with({ kind: "bisect" }, (s) => bisect(labels, s, st))
    .with({ kind: P.union("pair", "mix", "sign", "order") }, (s) => stringsPicture(labels, s, st, win(s)))
    .exhaustive();
}
