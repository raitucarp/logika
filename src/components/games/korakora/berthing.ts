import { find, omit } from "lodash-es";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { berthIsle, fits, fleetOf, needed, planDone, planPossible, sourceIsle } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, say, sideVariables } from "./text";
import type { Isle, Labels, PlanStep, Specification } from "./types";
import { createBerthBump } from "./berth-bump";

type ActionFunction<Value extends unknown[]> = (planStep: PlanStep, ...actionArguments: Value) => void;

/**
 * Berthing by hand. Click a boat of the sailing fleet, then a berth of the
 * other island. A berth that already holds a boat refuses (two boats in one
 * berth: the plan is no longer one-to-one), a berth that is too short sends
 * the boat back (a wasted move), and clicking the selected boat again calls
 * it home. Empty berths are allowed. "Impossible" is right only when no
 * one-to-one plan exists at all.
 */
export function createBerthing(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene,
  tween: Tweener
) {
  const {
    handDone,
    planEmpty,
    planFull,
    notTurn,
    wrongIsle,
    pickBoat,
    collide,
    tooShort,
    floatOk,
    claimPlanWrong,
    claimPlanRight,
  } = labels;
  const { toast, mistake, good, finish, idle, synchronize } = flow;
  const name = (id: string) => say(labels, id);
  const { at, bump, done } = createBerthBump({
    scene,
    specification,
    state,
    synchronize,
    tween,
    labels,
    finish,
    handDone,
    planEmpty,
    name,
    planFull,
  });

  const select = (id: string | null) => {
    state.selected = id;
    synchronize();
  };

  const recall = (planStep: PlanStep, id: string) => {
    state.moor = { ...state.moor, [planStep.side]: omit(state.moor[planStep.side], id) };
    state.moves += 1;
    state.selected = null;
    toast(fill(labels.recall, { boat: name(id) }), "info");
    synchronize();
  };

  const clickBoat = (planStep: PlanStep, isle: Isle, id: string) => {
    if (isle !== sourceIsle(planStep.side))
      return toast(fill(notTurn, sideVariables(labels, specification, planStep.side)), "info");
    if (state.selected === id) return state.moor[planStep.side][id] !== undefined ? recall(planStep, id) : select(null);
    select(id);
  };

  const clickBerth = (planStep: PlanStep, isle: Isle, berth: string) => {
    const variables = sideVariables(labels, specification, planStep.side);
    if (isle !== berthIsle(planStep.side)) return toast(fill(wrongIsle, variables), "info");
    const moor = state.moor[planStep.side];
    const selected = state.selected;
    const isMooredByAnother = (key: string) => moor[key] === berth && key !== selected;
    const mine = find(Object.keys(moor), isMooredByAnother);
    if (selected === null) return mine !== undefined ? select(mine) : toast(fill(pickBoat, variables), "info");
    if (moor[selected] === berth) return recall(planStep, selected);
    const where = at(isle, berth);
    if (mine !== undefined) {
      void bump(selected, berth);
      const text = fill(collide, { berth: name(berth), other: name(mine), boat: name(selected) });
      return mistake(
        text,
        { first: isle === "first" ? [berth] : [], second: isle === "second" ? [berth] : [], tone: "bad" },
        where
      );
    }
    if (!fits(specification, planStep.side, selected, berth)) {
      state.moves += 1;
      void bump(selected, berth);
      return toast(fill(tooShort, { boat: name(selected), berth: name(berth) }), "info");
    }
    state.moor = { ...state.moor, [planStep.side]: { ...moor, [selected]: berth } };
    state.moves += 1;
    state.selected = null;
    const flash = {
      first: isle === "first" ? [berth] : [],
      second: isle === "second" ? [berth] : [],
      tone: "good" as const,
    };
    if (planDone(state.moor[planStep.side], needed(specification, planStep))) return done(planStep, where);
    good(where, floatOk, flash);
  };

  const claim = (planStep: PlanStep) => {
    const variables = {
      ...sideVariables(labels, specification, planStep.side),
      n: fleetOf(specification, sourceIsle(planStep.side)).items.length,
      m: fleetOf(specification, berthIsle(planStep.side)).items.length,
    };
    if (planPossible(specification, planStep.side)) return mistake(fill(claimPlanWrong, variables), null, null);
    void finish(fill(claimPlanRight, variables), null, null, 2.6);
  };

  const guard =
    <Value extends unknown[]>(action: ActionFunction<Value>) =>
    (...actionArguments: Value) => {
      const step = flow.step();
      if (!idle() || step.kind !== "plan") return;
      action(step, ...actionArguments);
    };

  return { clickBoat: guard(clickBoat), clickBerth: guard(clickBerth), claim: guard(claim) };
}

export type Berthing = ReturnType<typeof createBerthing>;
