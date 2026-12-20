import { clamp, flatMap, initial, last, map, mean, range, reduce, some } from "lodash-es";

/** Rough width of one bold 13 px character, and the room kept between two neighbouring labels. */
const cellHeight = 7.6;
const GAP = 6;
const halfWidth = (text: string) => (text.length * cellHeight) / 2;

export interface MarkAt {
  readonly x: number;
  readonly text: string;
}

/** Where a mark's label goes: its centre, and whether it was moved off its mark (so it is lifted and drawn with a leader). */
export type Labelled<Mark extends MarkAt> = Mark & { labelX: number; isLifted: boolean };

/**
 * Label centres for one row's marks, sorted by x: each label is pushed right just clear of the one before, then
 * every run of pushed labels is centred back over its own marks and kept inside [left, right]. A run of one mark
 * stays on its mark; the labels of a longer run are lifted and joined to their marks by leaders.
 */
export function spreadLabels<Mark extends MarkAt>(marks: Mark[], left: number, right: number): Labelled<Mark>[] {
  const pushLabelClear = (accumulator: number[], { x, text }: Mark, index: number) => [
    ...accumulator,
    index === 0 ? x : Math.max(x, accumulator[index - 1] + halfWidth(marks[index - 1].text) + GAP + halfWidth(text)),
  ];
  const pushed = reduce(marks, pushLabelClear, []);
  const groupPushedRun = (accumulator: number[][], index: number) =>
    index > 0 && pushed[index] > marks[index].x
      ? [...initial(accumulator), [...(last(accumulator) ?? []), index]]
      : [...accumulator, [index]];
  const runs = reduce(range(marks.length), groupPushedRun, []);
  const createSpreadLabel = (run: number[]) => {
    const measureShift = (markIndex: number) => pushed[markIndex] - marks[markIndex].x;
    const shift = mean(map(run, measureShift));
    const isNotX = (markIndex: number) => pushed[markIndex] - shift !== marks[markIndex].x;
    const isLifted = run.length > 1 && some(run, isNotX);
    const centerLabel = (markIndex: number) => ({
      ...marks[markIndex],
      labelX: clamp(
        pushed[markIndex] - shift,
        left + halfWidth(marks[markIndex].text),
        right - halfWidth(marks[markIndex].text)
      ),
      isLifted,
    });
    return map(run, centerLabel);
  };
  return flatMap(runs, createSpreadLabel);
}
