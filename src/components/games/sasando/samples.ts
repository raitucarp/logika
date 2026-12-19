import { flatMap, map, range, take } from "lodash-es";
import { match } from "ts-pattern";
import { parse, type Q } from "./rat";
import { bisectTurn, candidate, rightDigit } from "./rules";
import { witness } from "./seq";
import { createState, stepStart, type SessionState } from "./state";
import { stringsOf } from "./text";
import type { BisectStep, DigitsStep, Spec, Step } from "./types";

/**
 * Sample states of each step, the widest things it may show (every turn
 * hovered, every string chosen, the whole bisection run, every digit), so
 * the layout can reserve room for any text before play begins.
 */

/** The pegs after each correct test of a bisection, as prefixes. */
export function bisectRun(bisectStep: BisectStep, tests: number) {
  const { set, p, q } = bisectStep;
  const run = (f: Q[], g: Q[], k: number): { f: Q[]; g: Q[] }[] => {
    if (k >= tests) return [{ f, g }];
    const t = bisectTurn(set, f[f.length - 1], g[g.length - 1]);
    return [{ f, g }, ...run([...f, t.f], [...g, t.g], k + 1)];
  };
  return run([parse(p)], [parse(q)], 0);
}

/** Stevin's marks after each digit, as prefixes. */
function digitRun(digitsStep: DigitsStep, base: Q[]) {
  const { count, r } = digitsStep;
  const run = (locked: Q[], k: number): Q[][] => {
    if (k > count) return [locked];
    const rational = locked[locked.length - 1];
    return [locked, ...run([...locked, candidate(rational, rightDigit(rational, k, r), k)], k + 1)];
  };
  return run(base, 1);
}

export function samplesOf(spec: Spec, step: Step): SessionState[] {
  const base: SessionState = { ...createState(spec), ...stepStart(step) };
  const hovers = (st: Partial<SessionState>) => map(range(step.turns), (n) => ({ ...base, ...st, hover: { turn: n } }));
  const ids = map(stringsOf(step), "id");
  return match(step)
    .with({ kind: "settle" }, (s) => [
      ...hovers({ shown: s.turns, gate: s.turns - 2 }),
      ...map(range(s.turns - 1), (l) => ({ ...base, shown: s.turns, gate: l, witness: witness(s.seq, parse(s.eps), l) })),
    ])
    .with({ kind: "digits" }, (digitsStep) =>
      flatMap(digitRun(digitsStep, base.locked), (locked) => map([0, 9], (d) => ({ ...base, locked, cand: d, strikes: [{ d, isLow: d === 0 }, { d: 9 - d, isLow: d !== 0 }] }))))
    .with({ kind: "bisect" }, (bisectStep) => map(bisectRun(bisectStep, bisectStep.turns - 1), ({ f, g }) => ({ ...base, f, g })))
    .with({ kind: "pair" }, (pairStep) =>
      flatMap(pairStep.left, ({ id }, index) => hovers({ left: id, right: pairStep.right[index % pairStep.right.length].id, settled: take(ids, 2 * Math.min(pairStep.left.length, pairStep.right.length)) })))
    .with({ kind: "mix" }, ({ strings }) => flatMap(strings, ({ id }) => flatMap(strings, (otherString) => (id === otherString.id ? [] : hovers({ picks: [id, otherString.id] })))))
    .with({ kind: "sign" }, ({ strings }) => flatMap(range(strings.length), (index) => hovers({ settled: take(ids, index) })))
    .with({ kind: "order" }, () => hovers({ settled: ids }))
    .exhaustive();
}
