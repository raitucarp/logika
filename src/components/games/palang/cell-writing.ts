import { every, filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { forced, openClues } from "./clues";
import type { Flow } from "./flow";
import { abarOf, onOwn, toggled } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { abarFact, fill, ownFact, setText } from "./text";
import type { Labels, Specification, TebakStep } from "./types";

interface FlashState {
  readonly cells: [number, number][];
  readonly plaques: never[];
  readonly tone: "good";
}

const hasIsDone = (isDone: boolean | null) => isDone !== null;

const hasIsCurrentlyDone = (isCurrentlyDone: boolean | null) => isCurrentlyDone !== null;

export interface CellWritingContext {
  state: SessionState;
  toast: Flow["toast"];
  labels: Labels;
  tagAt: (x: number) => string;
  length: number;
  cellAt: Scene["cellAt"];
  hop: (row: number, column: number) => number | undefined;
  mistake: Flow["mistake"];
  good: Flow["good"];
  finish: Flow["finish"];
  tags: Specification["tags"];
}

export const createCellWriting = ({
  state,
  toast,
  labels,
  tagAt,
  length,
  cellAt,
  hop,
  mistake,
  good,
  finish,
  tags,
}: CellWritingContext) => {
  const setDiagonal = (x: number, isMember: boolean) => {
    const decideDiagonalHouse = (isDone: boolean | null, index: number) => (index === x ? isMember : isDone);
    state.diagonal = map(state.diagonal, decideDiagonalHouse);
    const revealDiagonalRow = (row: (boolean | null)[], index: number) => {
      const revealDiagonalCell = (isKnown: boolean | null, position: number) =>
        index === x && position === x ? isMember : isKnown;
      return map(row, revealDiagonalCell);
    };
    state.known = map(state.known, revealDiagonalRow);
  };

  const decide = ({ clues }: TebakStep, x: number, isOwnClaim: boolean) => {
    if (state.diagonal[x] !== null) return toast(fill(labels.decided, { h: tagAt(x) }), "info");
    const isTruth = onOwn(state.truth, x);
    const isSure = forced(length, openClues(clues ?? [], state.opened), state.known, state.diagonal)[x];
    const variables = {
      h: tagAt(x),
      fact: ownFact(labels, tagAt(x), isTruth),
      abar: abarFact(labels, tagAt(x), !isTruth),
    };
    const at = cellAt(isOwnClaim ? x : -1, x);
    setDiagonal(x, isTruth);
    hop(x, x);
    hop(-1, x);
    const flash: FlashState = {
      cells: [
        [x, x],
        [-1, x],
      ],
      plaques: [],
      tone: "good" as const,
    };
    const whenWrong = () =>
      mistake(fill(isSure === null ? labels.wrongGuess : labels.wrongForced, variables), at, { ...flash, tone: "bad" });
    const whenGuess = () => {
      state.guesses += 1;
      toast(fill(labels.guess, variables), "info");
      good(at, labels.floatGuess, flash);
    };
    const whenSure = () => {
      toast(fill(isTruth ? labels.okDiag : labels.okAbar, variables), "good");
      good(at, labels.floatOk, flash);
    };
    match({ isRight: isOwnClaim === isTruth, isGuess: isSure === null })
      .with({ isRight: false }, whenWrong)
      .with({ isGuess: true }, whenGuess)
      .otherwise(whenSure);
    if (state.isDone || !every(state.diagonal, hasIsDone)) return;
    state.extra += Math.max(0, state.opened.length - state.targetSeals);
    finish(fill(labels.tebakDone, { set: setText(labels, tags, abarOf(state.truth)) }), cellAt(-1, x));
  };

  const write = (row: number, column: number) => {
    if (row < 0) return toast(labels.cellIdle, "info");
    if (row !== column)
      return mistake(fill(labels.diriWrong, { h: tagAt(row), h2: tagAt(column) }), cellAt(row, column), {
        cells: [[row, column]],
        plaques: [],
        tone: "bad",
      });
    if (state.diagonal[row] !== null) return toast(fill(labels.decided, { h: tagAt(row) }), "info");
    state.truth = toggled(state.truth, row, row);
    setDiagonal(row, true);
    hop(row, row);
    const isDone = every(state.diagonal, hasIsCurrentlyDone);
    if (!isDone) {
      toast(fill(labels.diriOk, { h: tagAt(row) }), "good");
      return good(cellAt(row, row), labels.floatOk, { cells: [[row, row]], plaques: [], tone: "good" });
    }
    const writeSingletonSet = (x: number) => setText(labels, tags, [x]);
    const lists = map(range(length), writeSingletonSet).join(", ");
    const isMissingFromDiagonal = (x: number) => !state.diagonal[x];
    finish(
      fill(labels.diriDone, { sets: lists, set: setText(labels, tags, filter(range(length), isMissingFromDiagonal)) }),
      cellAt(row, row)
    );
  };

  return { decide, write };
};
