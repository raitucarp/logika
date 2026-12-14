import { every, filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { forced, openClues } from "./clues";
import type { Flow } from "./flow";
import { abarOf, mismatches, onOwn, toggled } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { abarFact, fill, ownFact, setText, tagOf } from "./text";
import type { CobaStep, Labels, Spec, TebakStep } from "./types";

/**
 * What a click on a cell of the table does. Deciding (tebak): the diagonal
 * cell of house x says "x is on its own list", the Ā cell of x says "x is
 * not, so x belongs to Ā"; exactly one of the two is true, and the clues
 * opened so far must settle it (a right answer they do not settle is a
 * guess). Trying (coba): flip any cell of g(x); Ā follows the diagonal.
 * Writing (diri): every house writes only itself.
 */
export function createActions(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { mistake, good, finish, idle, toast } = flow;
  const n = spec.tags.length;
  const t = (x: number) => tagOf(spec.tags, x);
  const hop = (r: number, c: number) => (r < 0 ? scene.layer.board?.counter : scene.rows()[r])?.slips[c]?.hop();
  const setDiag = (x: number, v: boolean) => {
    state.diag = map(state.diag, (d, i) => (i === x ? v : d));
    state.known = map(state.known, (row, i) => map(row, (k, j) => (i === x && j === x ? v : k)));
  };

  const decide = (s: TebakStep, x: number, claimOwn: boolean) => {
    if (state.diag[x] !== null) return toast(fill(labels.decided, { h: t(x) }), "info");
    const truth = onOwn(state.truth, x);
    const sure = forced(n, openClues(s.clues ?? [], state.opened), state.known, state.diag)[x];
    const vars = { h: t(x), fact: ownFact(labels, t(x), truth), abar: abarFact(labels, t(x), !truth) };
    const at = scene.cellAt(claimOwn ? x : -1, x);
    setDiag(x, truth);
    hop(x, x);
    hop(-1, x);
    const flash = { cells: [[x, x], [-1, x]] as [number, number][], plaques: [], tone: "good" as const };
    if (claimOwn !== truth) mistake(fill(sure === null ? labels.wrongGuess : labels.wrongForced, vars), at, { ...flash, tone: "bad" });
    else if (sure === null) {
      state.guesses += 1;
      toast(fill(labels.guess, vars), "info");
      good(at, labels.floatGuess, flash);
    } else {
      toast(fill(truth ? labels.okDiag : labels.okAbar, vars), "good");
      good(at, labels.floatOk, flash);
    }
    if (state.done || !every(state.diag, (d) => d !== null)) return;
    state.extra += Math.max(0, state.opened.length - state.par);
    finish(fill(labels.tebakDone, { set: setText(labels, spec.tags, abarOf(state.truth)) }), scene.cellAt(-1, x));
  };

  const tryCell = (s: CobaStep, r: number, y: number) => {
    if (r !== s.x) return toast(fill(labels.cobaOther, { h: t(s.x) }), "info");
    state.truth = toggled(state.truth, r, y);
    state.known = map(state.truth, (row) => map(row, (v): boolean | null => v));
    state.diag = map(range(n), (x) => onOwn(state.truth, x));
    hop(r, y);
    hop(-1, y);
    const vars = { h: t(s.x), h2: t(y) };
    const differ = mismatches(state.truth, s.x).includes(y);
    if (y === s.x) toast(fill(labels.cobaFlip, { ...vars, fact: ownFact(labels, t(y), onOwn(state.truth, y)), abar: abarFact(labels, t(y), !onOwn(state.truth, y)) }), "info");
    else toast(fill(differ ? labels.cobaBreak : labels.cobaMatch, vars), differ ? "info" : "good");
    flow.sync();
  };

  const write = (r: number, c: number) => {
    if (r < 0) return toast(labels.cellIdle, "info");
    if (r !== c) return mistake(fill(labels.diriWrong, { h: t(r), h2: t(c) }), scene.cellAt(r, c), { cells: [[r, c]], plaques: [], tone: "bad" });
    if (state.diag[r] !== null) return toast(fill(labels.decided, { h: t(r) }), "info");
    state.truth = toggled(state.truth, r, r);
    setDiag(r, true);
    hop(r, r);
    const done = every(state.diag, (d) => d !== null);
    if (!done) {
      toast(fill(labels.diriOk, { h: t(r) }), "good");
      return good(scene.cellAt(r, r), labels.floatOk, { cells: [[r, r]], plaques: [], tone: "good" });
    }
    const lists = map(range(n), (x) => setText(labels, spec.tags, [x])).join(", ");
    finish(fill(labels.diriDone, { sets: lists, set: setText(labels, spec.tags, filter(range(n), (x) => !state.diag[x])) }), scene.cellAt(r, r));
  };

  const clickCell = (r: number, c: number) => {
    if (!idle()) return;
    match(flow.step())
      .with({ kind: "tebak" }, (s) => (r === c ? decide(s, c, true) : r === -1 ? decide(s, c, false) : toast(labels.cellIdle, "info")))
      .with({ kind: "coba" }, (s) => tryCell(s, r, c))
      .with({ kind: "diri" }, () => write(r, c))
      .otherwise(() => toast(labels.clueIdle, "info"));
  };

  return { clickCell };
}

export type Actions = ReturnType<typeof createActions>;
