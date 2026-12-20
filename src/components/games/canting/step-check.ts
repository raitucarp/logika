import { find, includes, join, sortBy, without } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { imageDifference } from "./rules";
import { faultsOf, imageOf, restrictTo } from "./dots";
import { clothOf, columnsLeft, type SessionState } from "./state";
import { fill, graphText, setText } from "./text";
import type { AskStep, CutStep, Labels, Specification } from "./types";

/**
 * The reading steps: inspecting Babah Liong's cloth (accept it, or click
 * every faulty column), cutting the cloth down to C (f↾C), marking the rows
 * of f[C], and answering a question about the gawangan.
 */
export function checkSteps(specification: Specification, labels: Labels, state: SessionState, flow: Flow) {
  const { penalize, toast, changed, finish } = flow;
  const {
    alreadyFound,
    wrongColumn,
    foundMany,
    listJoin,
    foundNone,
    rejectDone,
    goodAccept,
    badAccept,
    cutAlready,
    cutWrong,
    cutOne,
    cutFinish,
    imageGood,
    imageMiss,
    imageExtra,
  } = labels;
  const cloth = () => clothOf(specification, state.step);
  const hint = () => specification.steps[state.step].hint;
  const bad = (why: string) => penalize(`${why} ${hint()}`.trim());

  /** Inspection: a click on a column names it faulty. */
  const inspectColumn = (column: string) => {
    const faults = faultsOf(cloth().columns, state.dots);
    const fault = find(faults, { column });
    if (includes(state.found, column)) return toast(fill(alreadyFound, { x: column }), "info");
    if (!fault) return bad(fill(wrongColumn, { x: column, y: (state.dots[column] ?? [])[0] ?? "" }));
    const readColumnOrder = (character: string) => cloth().columns.indexOf(character);
    state.found = sortBy([...state.found, column], readColumnOrder);
    const whenMany = () => fill(foundMany, { x: column, ys: join(fault.rows, listJoin) });
    const whenNone = () => fill(foundNone, { x: column });
    const why = match(fault.kind).with("many", whenMany).with("none", whenNone).exhaustive();
    if (state.found.length < faults.length) {
      toast(why, "good");
      return changed();
    }
    finish(`${why} ${rejectDone}`);
  };

  const accept = () => {
    const faults = faultsOf(cloth().columns, state.dots);
    if (faults.length === 0) return finish(fill(goodAccept, { graph: graphText({ ...cloth(), dots: state.dots }) }));
    bad(fill(badAccept, { n: faults.length }));
  };

  /** Restriction: cut away every column outside C, never one inside it. */
  const cutColumn = ({ keep }: CutStep, column: string) => {
    if (includes(state.cut, column)) return toast(fill(cutAlready, { x: column }), "info");
    if (includes(keep, column)) return bad(fill(cutWrong, { x: column, set: setText(keep) }));
    state.cut = [...state.cut, column];
    const left = without(cloth().columns, ...state.cut, ...keep);
    if (left.length) {
      toast(fill(cutOne, { x: column, n: left.length }), "info");
      return changed();
    }
    const kept = { ...cloth(), dots: restrictTo(state.dots, keep) };
    finish(fill(cutFinish, { set: setText(keep), graph: graphText(kept, keep) }));
  };

  /** The image: toggle a row, then hand over the rows of f[C]. */
  const toggleRow = (row: string) => {
    const readRowOrder = (character: string) => cloth().rows.indexOf(character);
    state.marked = includes(state.marked, row)
      ? without(state.marked, row)
      : sortBy([...state.marked, row], readRowOrder);
    changed();
  };

  const handImage = () => {
    const clothSpecification = cloth();
    const left = columnsLeft(clothSpecification, state);
    const want = imageOf(state.dots, left, clothSpecification.rows);
    const { miss, extra } = imageDifference(state.marked, want);
    if (!miss.length && !extra.length) return finish(fill(imageGood, { set: setText(left), image: setText(want) }));
    const why = [
      miss.length ? fill(imageMiss, { rows: setText(miss) }) : "",
      extra.length ? fill(imageExtra, { rows: setText(extra) }) : "",
    ];
    bad(join(why.filter(Boolean), " "));
  };

  const answer = ({ options }: AskStep, index: number) => {
    const option = options[index];
    if (!option) return;
    if (option.correct) return finish(option.why);
    penalize(option.why);
  };

  return { inspectColumn, accept, cutColumn, toggleRow, handImage, answer };
}
