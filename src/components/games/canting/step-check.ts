import { find, includes, join, sortBy, without } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { faultsOf, imageDiff, imageOf, restrictTo } from "./rules";
import { clothOf, colsLeft, type SessionState } from "./state";
import { fill, graphText, setText } from "./text";
import type { AskStep, CutStep, Labels, Spec } from "./types";

/**
 * The reading steps: inspecting Babah Liong's cloth (accept it, or click
 * every faulty column), cutting the cloth down to C (f↾C), marking the rows
 * of f[C], and answering a question about the gawangan.
 */
export function checkSteps(spec: Spec, labels: Labels, state: SessionState, flow: Flow) {
  const cloth = () => clothOf(spec, state.step);
  const hint = () => spec.steps[state.step].hint;
  const bad = (why: string) => flow.penalize(`${why} ${hint()}`.trim());

  /** Inspection: a click on a column names it faulty. */
  const inspectCol = (col: string) => {
    const faults = faultsOf(cloth().cols, state.dots);
    const fault = find(faults, { col });
    if (includes(state.found, col)) return flow.toast(fill(labels.alreadyFound, { x: col }), "info");
    if (!fault) return bad(fill(labels.wrongCol, { x: col, y: (state.dots[col] ?? [])[0] ?? "" }));
    state.found = sortBy([...state.found, col], (c) => cloth().cols.indexOf(c));
    const why = match(fault.kind)
      .with("many", () => fill(labels.foundMany, { x: col, ys: join(fault.rows, labels.listJoin) }))
      .with("none", () => fill(labels.foundNone, { x: col }))
      .exhaustive();
    if (state.found.length < faults.length) {
      flow.toast(why, "good");
      return flow.changed();
    }
    flow.finish(`${why} ${labels.rejectDone}`);
  };

  const accept = () => {
    const faults = faultsOf(cloth().cols, state.dots);
    if (faults.length === 0) return flow.finish(fill(labels.goodAccept, { graph: graphText({ ...cloth(), dots: state.dots }) }));
    bad(fill(labels.badAccept, { n: faults.length }));
  };

  /** Restriction: cut away every column outside C, never one inside it. */
  const cutCol = (step: CutStep, col: string) => {
    if (includes(state.cut, col)) return flow.toast(fill(labels.cutAlready, { x: col }), "info");
    if (includes(step.keep, col)) return bad(fill(labels.cutWrong, { x: col, set: setText(step.keep) }));
    state.cut = [...state.cut, col];
    const left = without(cloth().cols, ...state.cut, ...step.keep);
    if (left.length) {
      flow.toast(fill(labels.cutOne, { x: col, n: left.length }), "info");
      return flow.changed();
    }
    const kept = { ...cloth(), dots: restrictTo(state.dots, step.keep) };
    flow.finish(fill(labels.cutFinish, { set: setText(step.keep), graph: graphText(kept, step.keep) }));
  };

  /** The image: toggle a row, then hand over the rows of f[C]. */
  const toggleRow = (row: string) => {
    state.marked = includes(state.marked, row) ? without(state.marked, row) : sortBy([...state.marked, row], (r) => cloth().rows.indexOf(r));
    flow.changed();
  };

  const handImage = () => {
    const c = cloth();
    const left = colsLeft(c, state);
    const want = imageOf(state.dots, left, c.rows);
    const { miss, extra } = imageDiff(state.marked, want);
    if (!miss.length && !extra.length) return flow.finish(fill(labels.imageGood, { set: setText(left), image: setText(want) }));
    const why = [miss.length ? fill(labels.imageMiss, { rows: setText(miss) }) : "", extra.length ? fill(labels.imageExtra, { rows: setText(extra) }) : ""];
    bad(join(why.filter(Boolean), " "));
  };

  const answer = (step: AskStep, i: number) => {
    const o = step.options[i];
    if (!o) return;
    if (o.correct) return flow.finish(o.why);
    flow.penalize(o.why);
  };

  return { inspectCol, accept, cutCol, toggleRow, handImage, answer };
}
