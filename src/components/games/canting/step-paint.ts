import { every, includes, without } from "lodash-es";
import type { Flow } from "./flow";
import { judge, pairsOf } from "./rules";
import { clothOf, keyOf, type SessionState } from "./state";
import { fill, graphText, verdictText } from "./text";
import type { Labels, PaintStep, Spec } from "./types";

/**
 * Painting: one tap waxes an empty column at a row (one wax), a tap on a
 * dot lifts it (one lift; pattern dots stay), and a second dot in a column
 * is refused with the rule it would break. Celup dyes the cloth: it must
 * be the graph of a function (every column one dot) meeting every clue.
 */
export function paintStep(spec: Spec, labels: Labels, state: SessionState, flow: Flow, step: PaintStep) {
  const { counts, clues, hint } = step;
  const { toast, changed, lose, penalize, finish } = flow;
  const { toastNoLift, toastNoWax, toastLifted, toastTaken, loseWax, toastAllFilled, loseStuck, dyed } = labels;
  const cloth = () => clothOf(spec, state.step);
  const filled = () => every(cloth().cols, (col) => (state.dots[col] ?? []).length === 1);

  const lift = (col: string, row: string) => {
    if (includes(state.fixed, keyOf(col, row))) return toast(fill(labels.noteFixed, { x: col, y: row }), "info");
    if (state.lifts <= 0) return toast(toastNoLift, "info");
    if (state.wax <= 0) return toast(toastNoWax, "info");
    state.dots = { ...state.dots, [col]: without(state.dots[col] ?? [], row) };
    Object.assign(state, { lifts: state.lifts - 1, liftsUsed: state.liftsUsed + 1 });
    toast(fill(toastLifted, { x: col, y: row, n: state.lifts }), "info");
    changed();
  };

  const place = (col: string, row: string) => {
    const held = state.dots[col] ?? [];
    if (held.length) return toast(fill(toastTaken, { x: col, y: held[0] }), "info");
    if (state.wax <= 0) return lose(loseWax);
    state.dots = { ...state.dots, [col]: [row] };
    state.wax -= 1;
    changed();
    if (filled()) return toast(toastAllFilled, "info");
    if (state.wax <= 0) lose(loseWax);
  };

  const tapCell = (col: string, row: string) => (includes(state.dots[col] ?? [], row) ? lift(col, row) : place(col, row));

  const dye = () => {
    const clothSpec = cloth();
    const verdict = judge(clothSpec.cols, clothSpec.rows, state.dots, counts ?? {}, clues ?? []);
    const why = `${verdictText(labels, { ...clothSpec, dots: state.dots }, clues ?? [], verdict)} ${hint}`.trim();
    // A full cloth that can no longer change (no lift left, or no wax to dot again) cannot be mended.
    if (verdict.kind !== "ok" && filled() && (state.lifts <= 0 || state.wax <= 0)) return lose(fill(loseStuck, { why }));
    if (verdict.kind !== "ok") return penalize(why);
    state.isDyed = true;
    finish(fill(dyed, { graph: graphText({ ...clothSpec, dots: state.dots }), n: pairsOf(clothSpec.cols, state.dots).length }));
  };

  return { tapCell, dye, ready: filled };
}
