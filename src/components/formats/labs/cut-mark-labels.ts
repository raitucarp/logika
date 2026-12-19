import { clamp, flatMap, initial, last, map, mean, range, reduce, some } from "lodash-es";

/** Rough width of one bold 13 px character, and the room kept between two neighbouring labels. */
const CH = 7.6;
const GAP = 6;
const halfW = (t: string) => (t.length * CH) / 2;

export interface MarkAt {
  readonly x: number;
  readonly text: string;
}

/** Where a mark's label goes: its centre, and whether it was moved off its mark (so it is lifted and drawn with a leader). */
export type Labelled<M extends MarkAt> = M & { lx: number; isLifted: boolean };

/**
 * Label centres for one row's marks, sorted by x: each label is pushed right just clear of the one before, then
 * every run of pushed labels is centred back over its own marks and kept inside [left, right]. A run of one mark
 * stays on its mark; the labels of a longer run are lifted and joined to their marks by leaders.
 */
export function spreadLabels<M extends MarkAt>(marks: M[], left: number, right: number): Labelled<M>[] {
  const pushed = reduce(
    marks,
    (acc: number[], { x, text }, i) => [...acc, i === 0 ? x : Math.max(x, acc[i - 1] + halfW(marks[i - 1].text) + GAP + halfW(text))],
    []
  );
  const runs = reduce(
    range(marks.length),
    (acc: number[][], i) => (i > 0 && pushed[i] > marks[i].x ? [...initial(acc), [...(last(acc) ?? []), i]] : [...acc, [i]]),
    []
  );
  return flatMap(runs, (run) => {
    const shift = mean(map(run, (i) => pushed[i] - marks[i].x));
    const isLifted = run.length > 1 && some(run, (i) => pushed[i] - shift !== marks[i].x);
    return map(run, (i) => ({ ...marks[i], lx: clamp(pushed[i] - shift, left + halfW(marks[i].text), right - halfW(marks[i].text)), isLifted }));
  });
}
