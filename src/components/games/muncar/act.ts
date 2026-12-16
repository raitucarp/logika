import { last } from "lodash-es";
import { match } from "ts-pattern";
import type { Tweener } from "../engine";
import type { Board } from "./board";
import type { Flow } from "./flow";
import { worldOf } from "./geo";
import { explain, explainShed, filledPad } from "./messages";
import { walkPath } from "./path";
import type { Plan } from "./plan";
import { fromShed, move, type Outcome, type ShedChoice } from "./rules";
import { lowest, step } from "./slips";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Dir, Labels, Slip, Spec } from "./types";
import type { View } from "./view";

export interface ActDeps {
  spec: Spec;
  labels: Labels;
  state: SessionState;
  flow: Flow;
  view: View;
  tween: Tweener;
  plan: () => Plan | null;
  alive: () => boolean;
}

/** Where a refused or failed step is shown. */
const spotOf = (o: Outcome): Slip | null =>
  match(o)
    .with({ kind: "sea" }, { kind: "stuck" }, (x) => x.to)
    .with({ kind: "farNone" }, { kind: "farInked" }, { kind: "early" }, (x) => x.crate.at)
    .otherwise(() => null);

/** Wahyu's actions: a step (walk or push), a walk to a tile, undo, and writing shed numbers as slips. */
export function createActions(d: ActDeps) {
  const { spec, labels, state, flow, view } = d;

  const commit = (next: Board) => {
    state.history = [...state.history, state.board];
    state.board = next;
    state.tally.moves += 1;
  };

  /** Crates that leave glide to their exit before they vanish. */
  const exitsFor = (o: Outcome) =>
    match(o)
      .with({ kind: "far" }, (x) => view.exits.set(x.crate.id, worldOf(d.plan()?.far[x.stall]?.at ?? step(x.crate.at, [2, 2]), 0.4)))
      .with({ kind: "push", loaded: true }, (x) => view.exits.set(x.crate.id, worldOf([x.moved.at[0] - 1.6, x.moved.at[1] - 1.6], -0.3)))
      .with({ kind: "merge" }, (x) => [x.crate, x.other].forEach((c) => view.exits.set(c.id, worldOf(x.made.at))))
      .with({ kind: "machine" }, (x) => view.exits.set(x.crate.id, worldOf(x.machine.at, 0.4)))
      .otherwise(() => undefined);

  const stepCore = (dir: Dir): boolean => {
    const r = move(spec, state.board, dir);
    const keep = r.outcome.kind === "push" && !r.outcome.loaded && !r.ink && !state.told.keep;
    const said = explain(labels, spec, r.outcome, keep);
    if (!r.next) {
      if (said?.mistake) flow.mistake(said.text, spotOf(r.outcome));
      else if (said) flow.toast(said.text, said.tone);
      return false;
    }
    const before = state.board;
    exitsFor(r.outcome);
    commit(r.next);
    if (r.ink) state.tally.ink += 1;
    if (keep) state.told.keep = true;
    if (said) flow.toast(said.text, said.tone);
    const pad = filledPad(spec, before, state.board);
    const o = r.outcome;
    if (pad) flow.celebrate(pad);
    if (o.kind === "far") flow.celebrate(step(o.crate.at, [1, 1]));
    if (o.kind === "merge" || o.kind === "machine") flow.celebrate(o.made.at);
    if (o.kind === "push" && o.loaded) flow.celebrate(lowest(o.crate.base));
    flow.settle();
    return true;
  };

  const stepDir = (dir: Dir) => (flow.idle() ? stepCore(dir) : false);

  /** Walk step by step to a free tile (each step is a move). */
  const walkTo = async (tile: Slip) => {
    const path = walkPath(spec, state.board, tile);
    if (!path || path.length === 0 || !flow.idle()) return;
    state.busy = true;
    flow.sync();
    await path.reduce(async (prev: Promise<boolean>, dir) => {
      if (!(await prev) || !d.alive() || state.done) return false;
      const ok = stepCore(dir);
      await d.tween.wait(0.11);
      return ok;
    }, Promise.resolve(true));
    state.busy = false;
    if (d.alive()) flow.sync();
  };

  const undo = () => {
    if (!flow.idle()) return;
    const prev = last(state.history);
    if (!prev) return flow.toast(labels.undoNone, "info");
    state.history = state.history.slice(0, -1);
    state.board = prev;
    state.shedPick = null;
    if (!state.told.undo) flow.toast(labels.undo, "info");
    state.told.undo = true;
    flow.sync();
  };

  const pickShed = (slot: number) => {
    if (!flow.idle()) return;
    state.shedPick = state.shedPick === slot ? null : slot;
    state.checking = null;
    if (state.shedPick !== null) flow.toast(fill(labels.shedPick, { n: (spec.shed ?? [])[slot] ?? 0 }), "info");
    flow.sync();
  };

  const chooseShed = (choice: ShedChoice) => {
    const slot = state.shedPick;
    if (slot === null || !flow.idle()) return;
    const r = fromShed(spec, state.board, slot, choice);
    const said = explainShed(labels, r.outcome);
    if (!r.next) return said.mistake ? flow.mistake(said.text, d.plan()?.shed[slot] ?? null) : flow.toast(said.text, said.tone);
    commit(r.next);
    state.shedPick = null;
    flow.toast(said.text, said.tone);
    if (r.outcome.kind === "shed") flow.celebrate(r.outcome.made.at);
    flow.settle();
  };

  return { stepDir, walkTo, undo, pickShed, chooseShed };
}

export type Actions = ReturnType<typeof createActions>;
