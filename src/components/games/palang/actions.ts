import { every, filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { forced, openClues } from "./clues";
import type { Flow } from "./flow";
import { abarOf, mismatches, onOwn, toggled } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { abarFact, fill, ownFact, setText, tagOf } from "./text";
import type { CobaStep, Labels, Spec, TebakStep } from "./types";

interface FlashState {
  readonly cells: [number, number][];
  readonly plaques: never[];
  readonly tone: "good";
}

/**
 * What a click on a cell of the table does. Deciding (tebak): the diagonal
 * cell of house x says "x is on its own list", the Ā cell of x says "x is
 * not, so x belongs to Ā"; exactly one of the two is true, and the clues
 * opened so far must settle it (a right answer they do not settle is a
 * guess). Trying (coba): flip any cell of g(x); Ā follows the diagonal.
 * Writing (diri): every house writes only itself.
 */
export function createActions(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { layer, rows, cellAt } = scene;
  const { tags } = spec;
  const { mistake, good, finish, idle, toast, sync } = flow;
  const n = tags.length;
  const t = (x: number) => tagOf(tags, x);
  const hop = (row: number, col: number) => (row < 0 ? layer.board?.counter : rows()[row])?.slips[col]?.hop();
  const setDiag = (x: number, isV: boolean) => {
    state.diag = map(state.diag, (isDone, index) => (index === x ? isV : isDone));
    state.known = map(state.known, (row, index) => map(row, (isKnown, position) => (index === x && position === x ? isV : isKnown)));
  };

  const decide = ({ clues }: TebakStep, x: number, isOwnClaim: boolean) => {
    if (state.diag[x] !== null) return toast(fill(labels.decided, { h: t(x) }), "info");
    const isTruth = onOwn(state.truth, x);
    const isSure = forced(n, openClues(clues ?? [], state.opened), state.known, state.diag)[x];
    const vars = { h: t(x), fact: ownFact(labels, t(x), isTruth), abar: abarFact(labels, t(x), !isTruth) };
    const at = cellAt(isOwnClaim ? x : -1, x);
    setDiag(x, isTruth);
    hop(x, x);
    hop(-1, x);
    const flash: FlashState = { cells: [[x, x], [-1, x]], plaques: [], tone: "good" as const };
    if (isOwnClaim !== isTruth) mistake(fill(isSure === null ? labels.wrongGuess : labels.wrongForced, vars), at, { ...flash, tone: "bad" });
    else if (isSure === null) {
      state.guesses += 1;
      toast(fill(labels.guess, vars), "info");
      good(at, labels.floatGuess, flash);
    } else {
      toast(fill(isTruth ? labels.okDiag : labels.okAbar, vars), "good");
      good(at, labels.floatOk, flash);
    }
    if (state.isDone || !every(state.diag, (isDone) => isDone !== null)) return;
    state.extra += Math.max(0, state.opened.length - state.par);
    finish(fill(labels.tebakDone, { set: setText(labels, tags, abarOf(state.truth)) }), cellAt(-1, x));
  };

  const tryCell = (cobaStep: CobaStep, r: number, y: number) => {
    if (r !== cobaStep.x) return toast(fill(labels.cobaOther, { h: t(cobaStep.x) }), "info");
    state.truth = toggled(state.truth, r, y);
    state.known = map(state.truth, (row) => map(row, (isV): boolean | null => isV));
    state.diag = map(range(n), (x) => onOwn(state.truth, x));
    hop(r, y);
    hop(-1, y);
    const vars = { h: t(cobaStep.x), h2: t(y) };
    const isDifferent = mismatches(state.truth, cobaStep.x).includes(y);
    if (y === cobaStep.x) toast(fill(labels.cobaFlip, { ...vars, fact: ownFact(labels, t(y), onOwn(state.truth, y)), abar: abarFact(labels, t(y), !onOwn(state.truth, y)) }), "info");
    else toast(fill(isDifferent ? labels.cobaBreak : labels.cobaMatch, vars), isDifferent ? "info" : "good");
    sync();
  };

  const write = (row: number, col: number) => {
    if (row < 0) return toast(labels.cellIdle, "info");
    if (row !== col) return mistake(fill(labels.diriWrong, { h: t(row), h2: t(col) }), cellAt(row, col), { cells: [[row, col]], plaques: [], tone: "bad" });
    if (state.diag[row] !== null) return toast(fill(labels.decided, { h: t(row) }), "info");
    state.truth = toggled(state.truth, row, row);
    setDiag(row, true);
    hop(row, row);
    const isDone = every(state.diag, (isCurrentlyDone) => isCurrentlyDone !== null);
    if (!isDone) {
      toast(fill(labels.diriOk, { h: t(row) }), "good");
      return good(cellAt(row, row), labels.floatOk, { cells: [[row, row]], plaques: [], tone: "good" });
    }
    const lists = map(range(n), (x) => setText(labels, tags, [x])).join(", ");
    finish(fill(labels.diriDone, { sets: lists, set: setText(labels, tags, filter(range(n), (x) => !state.diag[x])) }), cellAt(row, row));
  };

  const clickCell = (row: number, col: number) => {
    if (!idle()) return;
    match(flow.step())
      .with({ kind: "tebak" }, (tebakStep) => match(row)
        .when(() => row === col, () => decide(tebakStep, col, true))
        .when(() => row === -1, () => decide(tebakStep, col, false))
        .otherwise(() => toast(labels.cellIdle, "info")))
      .with({ kind: "coba" }, (cobaStep) => tryCell(cobaStep, row, col))
      .with({ kind: "diri" }, () => write(row, col))
      .otherwise(() => toast(labels.clueIdle, "info"));
  };

  return { clickCell };
}

export type Actions = ReturnType<typeof createActions>;
