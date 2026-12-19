import { includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Flow } from "./flow";
import { checkSteps } from "./step-check";
import { paintStep } from "./step-paint";
import { clothOf, keyOf, type SessionState, type Target } from "./state";
import { clueNote, fill, nameOf } from "./text";
import type { Labels, Spec, StepSpec } from "./types";

/** Player actions on the cloth and the papan (click or key) for the step in play, and the hover notes. */
export function createController(spec: Spec, labels: Labels, state: SessionState, flow: Flow) {
  const check = checkSteps(spec, labels, state, flow);
  const step = (): StepSpec => spec.steps[state.step];

  const tap = (target: Target | null) => {
    if (!target || state.isBusy || state.isDone) return;
    const stepSpec = step();
    match({ s: stepSpec, t: target })
      .with({ s: { kind: "paint" }, t: { kind: "cell", col: P.string, row: P.string } }, ({ s: p, t: c }) => paintStep(spec, labels, state, flow, p).tapCell(c.col, c.row))
      .with({ s: { kind: "paint" }, t: { kind: "button", id: "celup" } }, ({ s: p }) => paintStep(spec, labels, state, flow, p).dye())
      .with({ s: { kind: "inspect" }, t: { kind: P.union("cell", "col"), col: P.string } }, ({ t: c }) => check.inspectCol(c.col))
      .with({ s: { kind: "inspect" }, t: { kind: "button", id: "terima" } }, () => check.accept())
      .with({ s: { kind: "cut" }, t: { kind: P.union("cell", "col"), col: P.string } }, ({ s: c, t: x }) => check.cutCol(c, x.col))
      .with({ s: { kind: "image" }, t: { kind: P.union("cell", "row"), row: P.string } }, ({ t: c }) => check.toggleRow(c.row))
      .with({ s: { kind: "image" }, t: { kind: "button", id: "serah" } }, () => check.handImage())
      .with({ s: { kind: "ask" }, t: { kind: "button", id: P.string } }, ({ s: a, t: b }) => check.answer(a, Number(b.id.replace("opt", ""))))
      .otherwise(() => undefined);
  };

  /** The main button of the step (Enter). */
  const main = () =>
    match(step().kind)
      .with("paint", () => tap({ kind: "button", id: "celup" }))
      .with("inspect", () => tap({ kind: "button", id: "terima" }))
      .with("image", () => tap({ kind: "button", id: "serah" }))
      .otherwise(() => undefined);

  /** The long explanation of what the pointer reaches. */
  const note = (target: Target): string | null => {
    const stepSpec = step();
    const counts = stepSpec.kind === "paint" ? (stepSpec.counts ?? {}) : {};
    return match(target)
      .with({ kind: "col", col: P.string }, ({ col }) => fill(labels.noteCol, { x: col, name: nameOf(spec, col) }))
      .with({ kind: "row", row: P.string }, ({ row }) => fill(labels.noteRow, { y: row, name: nameOf(spec, row) }))
      .with({ kind: "chip", row: P.string }, ({ row }) => fill(counts[row] ? labels.noteChip : labels.noteChipZero, { y: row, n: counts[row] ?? 0 }))
      .with({ kind: "clue", index: P.number }, ({ index }) => (stepSpec.kind === "paint" && stepSpec.clues?.[index] ? clueNote(labels, spec, stepSpec.clues[index]) : null))
      .with({ kind: "cell", col: P.string, row: P.string }, ({ col, row }) =>
        stepSpec.kind === "paint" && includes(state.fixed, keyOf(col, row)) ? fill(labels.noteFixed, { x: col, y: row }) : null
      )
      .with({ kind: "button", id: "celup" }, () => labels.noteCelup)
      .with({ kind: "button", id: "terima" }, () => labels.noteTerima)
      .with({ kind: "button", id: "serah" }, () => labels.noteSerah)
      .otherwise(() => null);
  };

  /** Is the painted cloth complete (Celup pulses)? */
  const ready = () => {
    const stepSpec = step();
    return stepSpec.kind === "paint" && !state.isBusy && clothOf(spec, state.step).cols.every((col) => (state.dots[col] ?? []).length === 1);
  };

  return { tap, main, note, ready };
}

export type Controller = ReturnType<typeof createController>;
