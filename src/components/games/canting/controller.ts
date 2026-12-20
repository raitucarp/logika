import { constant, includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Flow } from "./flow";
import { checkSteps } from "./step-check";
import { paintStep } from "./step-paint";
import { clothOf, keyOf, type SessionState, type Target } from "./state";
import { clueNote, fill, nameOf } from "./text";
import type { Labels, Specification, StepSpecification, PaintStep, CutStep, AskStep } from "./types";

interface ColumnSpot {
  column: string;
}

interface RowSpot {
  row: string;
}

type CellSpot = ColumnSpot & RowSpot;

interface PaintTap {
  currentStep: PaintStep;
}

interface PaintCellTap extends PaintTap {
  target: CellSpot;
}

interface ColumnTap {
  target: ColumnSpot;
}

interface CutColumnTap extends ColumnTap {
  currentStep: CutStep;
}

interface ImageRowTap {
  target: RowSpot;
}

interface AnswerSpot {
  id: string;
}

interface AnswerTap {
  currentStep: AskStep;
  target: AnswerSpot;
}

interface WhenClueAndWithIndexInput {
  index: number;
}

/** Player actions on the cloth and the papan (click or key) for the step in play, and the hover notes. */
export function createController(specification: Specification, labels: Labels, state: SessionState, flow: Flow) {
  const check = checkSteps(specification, labels, state, flow);
  const step = (): StepSpecification => specification.steps[state.step];

  const tap = (target: Target | null) => {
    if (!target || state.isBusy || state.isDone) return;
    const whenPaintingCell = ({ currentStep, target: { column, row } }: PaintCellTap) =>
      paintStep(specification, labels, state, flow, currentStep).tapCell(column, row);
    const whenDyeing = ({ currentStep }: PaintTap) => paintStep(specification, labels, state, flow, currentStep).dye();
    const whenInspectingColumn = ({ target: { column } }: ColumnTap) => check.inspectColumn(column);
    const whenAccepting = () => check.accept();
    const whenCuttingColumn = ({ currentStep, target: { column } }: CutColumnTap) =>
      check.cutColumn(currentStep, column);
    const whenMarkingRow = ({ target: { row } }: ImageRowTap) => check.toggleRow(row);
    const whenHandingImage = () => check.handImage();
    const whenAnswerPicked = ({ currentStep, target: { id } }: AnswerTap) =>
      check.answer(currentStep, Number(id.replace("opt", "")));
    match({ currentStep: step(), target })
      .with(
        { currentStep: { kind: "paint" }, target: { kind: "cell", column: P.string, row: P.string } },
        whenPaintingCell
      )
      .with({ currentStep: { kind: "paint" }, target: { kind: "button", id: "celup" } }, whenDyeing)
      .with(
        { currentStep: { kind: "inspect" }, target: { kind: P.union("cell", "col"), column: P.string } },
        whenInspectingColumn
      )
      .with({ currentStep: { kind: "inspect" }, target: { kind: "button", id: "terima" } }, whenAccepting)
      .with(
        { currentStep: { kind: "cut" }, target: { kind: P.union("cell", "col"), column: P.string } },
        whenCuttingColumn
      )
      .with({ currentStep: { kind: "image" }, target: { kind: P.union("cell", "row"), row: P.string } }, whenMarkingRow)
      .with({ currentStep: { kind: "image" }, target: { kind: "button", id: "serah" } }, whenHandingImage)
      .with({ currentStep: { kind: "ask" }, target: { kind: "button", id: P.string } }, whenAnswerPicked)
      .otherwise(constant(undefined));
  };

  /** The main button of the step (Enter). */
  const main = () => {
    const whenPaint = () => tap({ kind: "button", id: "celup" });
    const whenInspect = () => tap({ kind: "button", id: "terima" });
    const whenImage = () => tap({ kind: "button", id: "serah" });
    return match(step().kind)
      .with("paint", whenPaint)
      .with("inspect", whenInspect)
      .with("image", whenImage)
      .otherwise(constant(undefined));
  };

  /** The long explanation of what the pointer reaches. */
  const note = (target: Target): string | null => {
    const stepSpecification = step();
    const counts = stepSpecification.kind === "paint" ? (stepSpecification.counts ?? {}) : {};
    const whenColumn = ({ column }: ColumnSpot) =>
      fill(labels.noteCol, { x: column, name: nameOf(specification, column) });
    const whenRowAndWithRow = ({ row }: RowSpot) => fill(labels.noteRow, { y: row, name: nameOf(specification, row) });
    const whenChipAndWithRow = ({ row }: RowSpot) =>
      fill(counts[row] ? labels.noteChip : labels.noteChipZero, { y: row, n: counts[row] ?? 0 });
    const whenClueAndWithIndex = ({ index }: WhenClueAndWithIndexInput) =>
      stepSpecification.kind === "paint" && stepSpecification.clues?.[index]
        ? clueNote(labels, specification, stepSpecification.clues[index])
        : null;
    const whenCellAndWithColumnAndWithRow = ({ column, row }: CellSpot) =>
      stepSpecification.kind === "paint" && includes(state.fixed, keyOf(column, row))
        ? fill(labels.noteFixed, { x: column, y: row })
        : null;
    return match(target)
      .with({ kind: "col", column: P.string }, whenColumn)
      .with({ kind: "row", row: P.string }, whenRowAndWithRow)
      .with({ kind: "chip", row: P.string }, whenChipAndWithRow)
      .with({ kind: "clue", index: P.number }, whenClueAndWithIndex)
      .with({ kind: "cell", column: P.string, row: P.string }, whenCellAndWithColumnAndWithRow)
      .with({ kind: "button", id: "celup" }, constant(labels.noteCelup))
      .with({ kind: "button", id: "terima" }, constant(labels.noteTerima))
      .with({ kind: "button", id: "serah" }, constant(labels.noteSerah))
      .otherwise(constant(null));
  };

  /** Is the painted cloth complete (Celup pulses)? */
  const ready = () => {
    const stepSpecification = step();
    const isLengthOfOne = (column: string) => (state.dots[column] ?? []).length === 1;
    return (
      stepSpecification.kind === "paint" &&
      !state.isBusy &&
      clothOf(specification, state.step).columns.every(isLengthOfOne)
    );
  };

  return { tap, main, note, ready };
}

export type Controller = ReturnType<typeof createController>;
