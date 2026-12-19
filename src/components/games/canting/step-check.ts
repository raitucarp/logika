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
  const { penalize, toast, changed, finish } = flow;
  const { alreadyFound, wrongCol, foundMany, listJoin, foundNone, rejectDone, goodAccept, badAccept, cutAlready, cutWrong, cutOne, cutFinish, imageGood, imageMiss, imageExtra } = labels;
  const cloth = () => clothOf(spec, state.step);
  const hint = () => spec.steps[state.step].hint;
  const bad = (why: string) => penalize(`${why} ${hint()}`.trim());

  /** Inspection: a click on a column names it faulty. */
  const inspectCol = (col: string) => {
    const faults = faultsOf(cloth().cols, state.dots);
    const fault = find(faults, { col });
    if (includes(state.found, col)) return toast(fill(alreadyFound, { x: col }), "info");
    if (!fault) return bad(fill(wrongCol, { x: col, y: (state.dots[col] ?? [])[0] ?? "" }));
    state.found = sortBy([...state.found, col], (character) => cloth().cols.indexOf(character));
    const why = match(fault.kind)
      .with("many", () => fill(foundMany, { x: col, ys: join(fault.rows, listJoin) }))
      .with("none", () => fill(foundNone, { x: col }))
      .exhaustive();
    if (state.found.length < faults.length) {
      toast(why, "good");
      return changed();
    }
    finish(`${why} ${rejectDone}`);
  };

  const accept = () => {
    const faults = faultsOf(cloth().cols, state.dots);
    if (faults.length === 0) return finish(fill(goodAccept, { graph: graphText({ ...cloth(), dots: state.dots }) }));
    bad(fill(badAccept, { n: faults.length }));
  };

  /** Restriction: cut away every column outside C, never one inside it. */
  const cutCol = ({ keep }: CutStep, col: string) => {
    if (includes(state.cut, col)) return toast(fill(cutAlready, { x: col }), "info");
    if (includes(keep, col)) return bad(fill(cutWrong, { x: col, set: setText(keep) }));
    state.cut = [...state.cut, col];
    const left = without(cloth().cols, ...state.cut, ...keep);
    if (left.length) {
      toast(fill(cutOne, { x: col, n: left.length }), "info");
      return changed();
    }
    const kept = { ...cloth(), dots: restrictTo(state.dots, keep) };
    finish(fill(cutFinish, { set: setText(keep), graph: graphText(kept, keep) }));
  };

  /** The image: toggle a row, then hand over the rows of f[C]. */
  const toggleRow = (row: string) => {
    state.marked = includes(state.marked, row) ? without(state.marked, row) : sortBy([...state.marked, row], (character) => cloth().rows.indexOf(character));
    changed();
  };

  const handImage = () => {
    const clothSpec = cloth();
    const left = colsLeft(clothSpec, state);
    const want = imageOf(state.dots, left, clothSpec.rows);
    const { miss, extra } = imageDiff(state.marked, want);
    if (!miss.length && !extra.length) return finish(fill(imageGood, { set: setText(left), image: setText(want) }));
    const why = [miss.length ? fill(imageMiss, { rows: setText(miss) }) : "", extra.length ? fill(imageExtra, { rows: setText(extra) }) : ""];
    bad(join(why.filter(Boolean), " "));
  };

  const answer = ({ options }: AskStep, index: number) => {
    const option = options[index];
    if (!option) return;
    if (option.correct) return finish(option.why);
    penalize(option.why);
  };

  return { inspectCol, accept, cutCol, toggleRow, handImage, answer };
}
