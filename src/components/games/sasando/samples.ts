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
export function bisectRun(s: BisectStep, tests: number) {
  const run = (f: Q[], g: Q[], k: number): { f: Q[]; g: Q[] }[] => {
    if (k >= tests) return [{ f, g }];
    const t = bisectTurn(s.set, f[f.length - 1], g[g.length - 1]);
    return [{ f, g }, ...run([...f, t.f], [...g, t.g], k + 1)];
  };
  return run([parse(s.p)], [parse(s.q)], 0);
}

/** Stevin's marks after each digit, as prefixes. */
function digitRun(s: DigitsStep, base: Q[]) {
  const run = (locked: Q[], k: number): Q[][] => {
    if (k > s.count) return [locked];
    const x = locked[locked.length - 1];
    return [locked, ...run([...locked, candidate(x, rightDigit(x, k, s.r), k)], k + 1)];
  };
  return run(base, 1);
}

export function samplesOf(spec: Spec, step: Step): SessionState[] {
  const base = { ...createState(spec), ...stepStart(step) } as SessionState;
  const hovers = (st: Partial<SessionState>) => map(range(step.turns), (n) => ({ ...base, ...st, hover: { turn: n } }) as SessionState);
  const ids = map(stringsOf(step), "id");
  return match(step)
    .with({ kind: "settle" }, (s) => [
      ...hovers({ shown: s.turns, gate: s.turns - 2 }),
      ...map(range(s.turns - 1), (l) => ({ ...base, shown: s.turns, gate: l, witness: witness(s.seq, parse(s.eps), l) }) as SessionState),
    ])
    .with({ kind: "digits" }, (s) =>
      flatMap(digitRun(s, base.locked), (locked) => map([0, 9], (d) => ({ ...base, locked, cand: d, strikes: [{ d, low: d === 0 }, { d: 9 - d, low: d !== 0 }] }) as SessionState)))
    .with({ kind: "bisect" }, (s) => map(bisectRun(s, s.turns - 1), (r) => ({ ...base, f: r.f, g: r.g }) as SessionState))
    .with({ kind: "pair" }, (s) =>
      flatMap(s.left, (l, i) => hovers({ left: l.id, right: s.right[i % s.right.length].id, settled: take(ids, 2 * Math.min(s.left.length, s.right.length)) })))
    .with({ kind: "mix" }, (s) => flatMap(s.strings, (x) => flatMap(s.strings, (y) => (x.id === y.id ? [] : hovers({ picks: [x.id, y.id] })))))
    .with({ kind: "sign" }, (s) => flatMap(range(s.strings.length), (i) => hovers({ settled: take(ids, i) })))
    .with({ kind: "order" }, () => hovers({ settled: ids }))
    .exhaustive();
}
