import { constant, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { mismatches, onOwn, toggled } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { abarFact, fill, ownFact, tagOf } from "./text";
import type { CobaStep, Labels, Specification, TebakStep } from "./types";
import { createCellWriting } from "./cell-writing";
const readIsMember = (isMember: boolean): boolean | null => isMember;
const revealTruthRow = (row: boolean[]) => map(row, readIsMember);

/**
 * What a click on a cell of the table does. Deciding (tebak): the diagonal
 * cell of house x says "x is on its own list", the Ā cell of x says "x is
 * not, so x belongs to Ā"; exactly one of the two is true, and the clues
 * opened so far must settle it (a right answer they do not settle is a
 * guess). Trying (coba): flip any cell of g(x); Ā follows the diagonal.
 * Writing (diri): every house writes only itself.
 */
export function createActions(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene
) {
  const { layer, rows, cellAt } = scene;
  const { tags } = specification;
  const { mistake, good, finish, idle, toast, synchronize } = flow;
  const length = tags.length;
  const tagAt = (x: number) => tagOf(tags, x);
  const hop = (row: number, column: number) => (row < 0 ? layer.board?.counter : rows()[row])?.slips[column]?.hop();
  const { decide, write } = createCellWriting({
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
  });

  const tryCell = (cobaStep: CobaStep, rowIndex: number, y: number) => {
    if (rowIndex !== cobaStep.x) return toast(fill(labels.cobaOther, { h: tagAt(cobaStep.x) }), "info");
    state.truth = toggled(state.truth, rowIndex, y);
    state.known = map(state.truth, revealTruthRow);
    const readOwnMembership = (x: number) => onOwn(state.truth, x);
    state.diagonal = map(range(length), readOwnMembership);
    hop(rowIndex, y);
    hop(-1, y);
    const variables = { h: tagAt(cobaStep.x), h2: tagAt(y) };
    const isDifferent = mismatches(state.truth, cobaStep.x).includes(y);
    if (y === cobaStep.x)
      toast(
        fill(labels.cobaFlip, {
          ...variables,
          fact: ownFact(labels, tagAt(y), onOwn(state.truth, y)),
          abar: abarFact(labels, tagAt(y), !onOwn(state.truth, y)),
        }),
        "info"
      );
    else toast(fill(isDifferent ? labels.cobaBreak : labels.cobaMatch, variables), isDifferent ? "info" : "good");
    synchronize();
  };

  const clickCell = (row: number, column: number) => {
    if (!idle()) return;
    const whenTebak = (tebakStep: TebakStep) => {
      const whenRowOfColumn = () => decide(tebakStep, column, true);
      const whenComplementRow = () => decide(tebakStep, column, false);
      const otherwiseCellIdle = () => toast(labels.cellIdle, "info");
      return match(row)
        .when(constant(row === column), whenRowOfColumn)
        .when(constant(row === -1), whenComplementRow)
        .otherwise(otherwiseCellIdle);
    };
    const whenCoba = (cobaStep: CobaStep) => tryCell(cobaStep, row, column);
    const whenDiri = () => write(row, column);
    const otherwiseClueIdle = () => toast(labels.clueIdle, "info");
    match(flow.step())
      .with({ kind: "tebak" }, whenTebak)
      .with({ kind: "coba" }, whenCoba)
      .with({ kind: "diri" }, whenDiri)
      .otherwise(otherwiseClueIdle);
  };

  return { clickCell };
}

export type Actions = ReturnType<typeof createActions>;
