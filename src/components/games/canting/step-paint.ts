import { every, includes, without } from "lodash-es";
import type { Flow } from "./flow";
import { judge } from "./rules";
import { pairsOf } from "./dots";
import { clothOf, keyOf, type SessionState } from "./state";
import { fill, graphText, verdictText } from "./text";
import type { Labels, PaintStep, Specification } from "./types";

/**
 * Painting: one tap waxes an empty column at a row (one wax), a tap on a
 * dot lifts it (one lift; pattern dots stay), and a second dot in a column
 * is refused with the rule it would break. Celup dyes the cloth: it must
 * be the graph of a function (every column one dot) meeting every clue.
 */
export function paintStep(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  step: PaintStep
) {
  const { counts, clues, hint } = step;
  const { toast, changed, lose, penalize, finish } = flow;
  const { toastNoLift, toastNoWax, toastLifted, toastTaken, loseWax, toastAllFilled, loseStuck, dyed } = labels;
  const cloth = () => clothOf(specification, state.step);
  const filled = () => {
    const isLengthOfOne = (column: string) => (state.dots[column] ?? []).length === 1;
    return every(cloth().columns, isLengthOfOne);
  };

  const lift = (column: string, row: string) => {
    if (includes(state.fixed, keyOf(column, row))) return toast(fill(labels.noteFixed, { x: column, y: row }), "info");
    if (state.lifts <= 0) return toast(toastNoLift, "info");
    if (state.wax <= 0) return toast(toastNoWax, "info");
    state.dots = { ...state.dots, [column]: without(state.dots[column] ?? [], row) };
    Object.assign(state, { lifts: state.lifts - 1, liftsUsed: state.liftsUsed + 1 });
    toast(fill(toastLifted, { x: column, y: row, n: state.lifts }), "info");
    changed();
  };

  const place = (column: string, row: string) => {
    const held = state.dots[column] ?? [];
    if (held.length) return toast(fill(toastTaken, { x: column, y: held[0] }), "info");
    if (state.wax <= 0) return lose(loseWax);
    state.dots = { ...state.dots, [column]: [row] };
    state.wax -= 1;
    changed();
    if (filled()) return toast(toastAllFilled, "info");
    if (state.wax <= 0) lose(loseWax);
  };

  const tapCell = (column: string, row: string) =>
    includes(state.dots[column] ?? [], row) ? lift(column, row) : place(column, row);

  const dye = () => {
    const clothSpecification = cloth();
    const verdict = judge(clothSpecification.columns, clothSpecification.rows, state.dots, counts ?? {}, clues ?? []);
    const why =
      `${verdictText(labels, { ...clothSpecification, dots: state.dots }, clues ?? [], verdict)} ${hint}`.trim();
    // A full cloth that can no longer change (no lift left, or no wax to dot again) cannot be mended.
    if (verdict.kind !== "ok" && filled() && (state.lifts <= 0 || state.wax <= 0))
      return lose(fill(loseStuck, { why }));
    if (verdict.kind !== "ok") return penalize(why);
    state.isDyed = true;
    finish(
      fill(dyed, {
        graph: graphText({ ...clothSpecification, dots: state.dots }),
        n: pairsOf(clothSpecification.columns, state.dots).length,
      })
    );
  };

  return { tapCell, dye, ready: filled };
}
