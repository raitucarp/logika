import { constant, last } from "lodash-es";
import { match } from "ts-pattern";
import type { Tweener } from "../engine";
import type { Board, Crate } from "./board";
import type { Flow } from "./flow";
import { worldOf } from "./geometry";
import { explain, explainShed, filledPad } from "./messages";
import { walkPath } from "./path";
import type { Plan } from "./plan";
import { fromShed, move, type ShedChoice } from "./rules";
import { type Outcome } from "./rules-outcomes";
import { lowest, step } from "./slips";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Direction, Labels, Slip, Specification } from "./types";
import type { View } from "./view";
import type { WhenFarInput, WhenMachineInput, WhenMergeInput, WhenPushAndLoadedInput } from "./act-types";
import { spotOf } from "./act-helpers";

export interface ActionDependencies {
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly flow: Flow;
  readonly view: View;
  readonly tween: Tweener;
  readonly plan: () => Plan | null;
  readonly alive: () => boolean;
}

/** Wahyu's actions: a step (walk or push), a walk to a tile, undo, and writing shed numbers as slips. */
export function createActions(actionDependencies: ActionDependencies) {
  const { specification, labels, state, flow, view, tween, alive } = actionDependencies;

  const commit = (next: Board) => {
    state.history = [...state.history, state.board];
    state.board = next;
    state.tally.moves += 1;
  };

  /** Crates that leave glide to their exit before they vanish. */
  const exitsFor = (outcome: Outcome) => {
    const whenFar = ({ crate, stall }: WhenFarInput) =>
      view.exits.set(crate.id, worldOf(actionDependencies.plan()?.far[stall]?.at ?? step(crate.at, [2, 2]), 0.4));
    const whenPushAndLoaded = ({ crate, moved }: WhenPushAndLoadedInput) =>
      view.exits.set(crate.id, worldOf([moved.at[0] - 1.6, moved.at[1] - 1.6], -0.3));
    const whenMerge = (x: WhenMergeInput) => {
      const setExits = ({ id }: Crate) => view.exits.set(id, worldOf(x.made.at));
      return [x.crate, x.other].forEach(setExits);
    };
    const whenMachine = ({ crate, machine }: WhenMachineInput) => view.exits.set(crate.id, worldOf(machine.at, 0.4));
    return match(outcome)
      .with({ kind: "far" }, whenFar)
      .with({ kind: "push", isLoaded: true }, whenPushAndLoaded)
      .with({ kind: "merge" }, whenMerge)
      .with({ kind: "machine" }, whenMachine)
      .otherwise(constant(undefined));
  };

  const stepCore = (direction: Direction): boolean => {
    const result = move(specification, state.board, direction);
    const shouldKeep =
      result.outcome.kind === "push" && !result.outcome.isLoaded && !result.hasInk && !state.told.shouldKeep;
    const said = explain(labels, specification, result.outcome, shouldKeep);
    if (!result.next) {
      if (said?.isMistake) flow.mistake(said.text, spotOf(result.outcome));
      if (said && !said.isMistake) flow.toast(said.text, said.tone);
      return false;
    }
    const before = state.board;
    exitsFor(result.outcome);
    commit(result.next);
    if (result.hasInk) state.tally.ink += 1;
    if (shouldKeep) state.told.shouldKeep = true;
    if (said) flow.toast(said.text, said.tone);
    const pad = filledPad(specification, before, state.board);
    const { outcome } = result;
    if (pad) flow.celebrate(pad);
    if (outcome.kind === "far") flow.celebrate(step(outcome.crate.at, [1, 1]));
    if (outcome.kind === "merge" || outcome.kind === "machine") flow.celebrate(outcome.made.at);
    if (outcome.kind === "push" && outcome.isLoaded) flow.celebrate(lowest(outcome.crate.base));
    flow.settle();
    return true;
  };

  const stepDirection = (direction: Direction) => (flow.idle() ? stepCore(direction) : false);

  /** Walk step by step to a free tile (each step is a move). */
  const walkTo = async (tile: Slip) => {
    const path = walkPath(specification, state.board, tile);
    if (!path || path.length === 0 || !flow.idle()) return;
    state.isBusy = true;
    flow.synchronize();
    const walkNextStep = async (previous: Promise<boolean>, direction: Direction) => {
      if (!(await previous) || !alive() || state.isDone) return false;
      const isOk = stepCore(direction);
      await tween.wait(0.11);
      return isOk;
    };
    await path.reduce(walkNextStep, Promise.resolve(true));
    state.isBusy = false;
    if (alive()) flow.synchronize();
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
    flow.synchronize();
  };

  const pickShed = (slot: number) => {
    if (!flow.idle()) return;
    state.shedPick = state.shedPick === slot ? null : slot;
    state.checking = null;
    if (state.shedPick !== null)
      flow.toast(fill(labels.shedPick, { n: (specification.shed ?? [])[slot] ?? 0 }), "info");
    flow.synchronize();
  };

  const chooseShed = (choice: ShedChoice) => {
    const slot = state.shedPick;
    if (slot === null || !flow.idle()) return;
    const shedResult = fromShed(specification, state.board, slot, choice);
    const said = explainShed(labels, shedResult.outcome);
    if (!shedResult.next)
      return said.isMistake
        ? flow.mistake(said.text, actionDependencies.plan()?.shed[slot] ?? null)
        : flow.toast(said.text, said.tone);
    commit(shedResult.next);
    state.shedPick = null;
    flow.toast(said.text, said.tone);
    if (shedResult.outcome.kind === "shed") flow.celebrate(shedResult.outcome.made.at);
    flow.settle();
  };

  return { stepDirection, walkTo, undo, pickShed, chooseShed };
}

export type Actions = ReturnType<typeof createActions>;
