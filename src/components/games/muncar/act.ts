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
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly flow: Flow;
  readonly view: View;
  readonly tween: Tweener;
  readonly plan: () => Plan | null;
  readonly alive: () => boolean;
}

/** Where a refused or failed step is shown. */
const spotOf = (outcome: Outcome): Slip | null =>
  match(outcome)
    .with({ kind: "sea" }, { kind: "stuck" }, ({ to }) => to)
    .with({ kind: "farNone" }, { kind: "farInked" }, { kind: "early" }, ({ crate }) => crate.at)
    .otherwise(() => null);

/** Wahyu's actions: a step (walk or push), a walk to a tile, undo, and writing shed numbers as slips. */
export function createActions(actDeps: ActDeps) {
  const { spec, labels, state, flow, view, tween, alive } = actDeps;

  const commit = (next: Board) => {
    state.history = [...state.history, state.board];
    state.board = next;
    state.tally.moves += 1;
  };

  /** Crates that leave glide to their exit before they vanish. */
  const exitsFor = (outcome: Outcome) =>
    match(outcome)
      .with({ kind: "far" }, ({ crate, stall }) => view.exits.set(crate.id, worldOf(actDeps.plan()?.far[stall]?.at ?? step(crate.at, [2, 2]), 0.4)))
      .with({ kind: "push", isLoaded: true }, ({ crate, moved }) => view.exits.set(crate.id, worldOf([moved.at[0] - 1.6, moved.at[1] - 1.6], -0.3)))
      .with({ kind: "merge" }, (x) => [x.crate, x.other].forEach(({ id }) => view.exits.set(id, worldOf(x.made.at))))
      .with({ kind: "machine" }, ({ crate, machine }) => view.exits.set(crate.id, worldOf(machine.at, 0.4)))
      .otherwise(() => undefined);

  const stepCore = (direction: Dir): boolean => {
    const result = move(spec, state.board, direction);
    const shouldKeep = result.outcome.kind === "push" && !result.outcome.isLoaded && !result.hasInk && !state.told.shouldKeep;
    const said = explain(labels, spec, result.outcome, shouldKeep);
    if (!result.next) {
      if (said?.isMistake) flow.mistake(said.text, spotOf(result.outcome));
      else if (said) flow.toast(said.text, said.tone);
      return false;
    }
    const before = state.board;
    exitsFor(result.outcome);
    commit(result.next);
    if (result.hasInk) state.tally.ink += 1;
    if (shouldKeep) state.told.shouldKeep = true;
    if (said) flow.toast(said.text, said.tone);
    const pad = filledPad(spec, before, state.board);
    const { outcome } = result;
    if (pad) flow.celebrate(pad);
    if (outcome.kind === "far") flow.celebrate(step(outcome.crate.at, [1, 1]));
    if (outcome.kind === "merge" || outcome.kind === "machine") flow.celebrate(outcome.made.at);
    if (outcome.kind === "push" && outcome.isLoaded) flow.celebrate(lowest(outcome.crate.base));
    flow.settle();
    return true;
  };

  const stepDir = (direction: Dir) => (flow.idle() ? stepCore(direction) : false);

  /** Walk step by step to a free tile (each step is a move). */
  const walkTo = async (tile: Slip) => {
    const path = walkPath(spec, state.board, tile);
    if (!path || path.length === 0 || !flow.idle()) return;
    state.isBusy = true;
    flow.sync();
    await path.reduce(async (previous: Promise<boolean>, direction) => {
      if (!(await previous) || !alive() || state.isDone) return false;
      const isOk = stepCore(direction);
      await tween.wait(0.11);
      return isOk;
    }, Promise.resolve(true));
    state.isBusy = false;
    if (alive()) flow.sync();
  };

  const undo = () => {
    if (!flow.idle()) return;
    const previous = last(state.history);
    if (!previous) return flow.toast(labels.undoNone, "info");
    state.history = state.history.slice(0, -1);
    state.board = previous;
    state.shedPick = null;
    if (!state.told.canUndo) flow.toast(labels.undo, "info");
    state.told.canUndo = true;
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
    if (!r.next) return said.isMistake ? flow.mistake(said.text, actDeps.plan()?.shed[slot] ?? null) : flow.toast(said.text, said.tone);
    commit(r.next);
    state.shedPick = null;
    flow.toast(said.text, said.tone);
    if (r.outcome.kind === "shed") flow.celebrate(r.outcome.made.at);
    flow.settle();
  };

  return { stepDir, walkTo, undo, pickShed, chooseShed };
}

export type Actions = ReturnType<typeof createActions>;
