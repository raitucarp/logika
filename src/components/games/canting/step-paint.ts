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
  const cloth = () => clothOf(spec, state.step);
  const filled = () => every(cloth().cols, (c) => (state.dots[c] ?? []).length === 1);

  const lift = (col: string, row: string) => {
    if (includes(state.fixed, keyOf(col, row))) return flow.toast(fill(labels.noteFixed, { x: col, y: row }), "info");
    if (state.lifts <= 0) return flow.toast(labels.toastNoLift, "info");
    if (state.wax <= 0) return flow.toast(labels.toastNoWax, "info");
    state.dots = { ...state.dots, [col]: without(state.dots[col] ?? [], row) };
    Object.assign(state, { lifts: state.lifts - 1, liftsUsed: state.liftsUsed + 1 });
    flow.toast(fill(labels.toastLifted, { x: col, y: row, n: state.lifts }), "info");
    flow.changed();
  };

  const place = (col: string, row: string) => {
    const held = state.dots[col] ?? [];
    if (held.length) return flow.toast(fill(labels.toastTaken, { x: col, y: held[0] }), "info");
    if (state.wax <= 0) return flow.lose(labels.loseWax);
    state.dots = { ...state.dots, [col]: [row] };
    state.wax -= 1;
    flow.changed();
    if (filled()) return flow.toast(labels.toastAllFilled, "info");
    if (state.wax <= 0) flow.lose(labels.loseWax);
  };

  const tapCell = (col: string, row: string) => (includes(state.dots[col] ?? [], row) ? lift(col, row) : place(col, row));

  const dye = () => {
    const c = cloth();
    const v = judge(c.cols, c.rows, state.dots, step.counts ?? {}, step.clues ?? []);
    const why = `${verdictText(labels, { ...c, dots: state.dots }, step.clues ?? [], v)} ${step.hint}`.trim();
    // A full cloth that can no longer change (no lift left, or no wax to dot again) cannot be mended.
    if (v.kind !== "ok" && filled() && (state.lifts <= 0 || state.wax <= 0)) return flow.lose(fill(labels.loseStuck, { why }));
    if (v.kind !== "ok") return flow.penalize(why);
    state.dyed = true;
    flow.finish(fill(labels.dyed, { graph: graphText({ ...c, dots: state.dots }), n: pairsOf(c.cols, state.dots).length }));
  };

  return { tapCell, dye, ready: filled };
}
