import * as THREE from "three";
import { find, map, omit } from "lodash-es";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { mooredZ } from "./harbour";
import { berthIsle, emptyBerths, fits, fleetOf, needed, planDone, planPossible, sourceIsle } from "./rules";
import type { Scene } from "./scene";
import { slotOf } from "./slots";
import type { SessionState } from "./state";
import { fill, say, sideVars } from "./text";
import type { Isle, Labels, PlanStep, Spec } from "./types";

/**
 * Berthing by hand. Click a boat of the sailing fleet, then a berth of the
 * other island. A berth that already holds a boat refuses (two boats in one
 * berth: the plan is no longer one-to-one), a berth that is too short sends
 * the boat back (a wasted move), and clicking the selected boat again calls
 * it home. Empty berths are allowed. "Impossible" is right only when no
 * one-to-one plan exists at all.
 */
export function createBerthing(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene, tween: Tweener) {
  const { handDone, planEmpty, planFull, notTurn, wrongIsle, pickBoat, collide, tooShort, floatOk, claimPlanWrong, claimPlanRight } = labels;
  const { toast, mistake, good, finish, idle, sync } = flow;
  const name = (id: string) => say(labels, id);
  const at = (isle: Isle, id: string) => {
    const { plan } = scene.layer;
    const s = slotOf(fleetOf(spec, isle), id) - state.offset;
    return plan ? new THREE.Vector3(plan.slotX(s), 0, mooredZ(isle, plan, 2)) : null;
  };

  const bump = async (boat: string, berth: string) => {
    Object.assign(state, { isBusy: true, bump: { boat, berth } });
    sync();
    await tween.wait(0.8);
    Object.assign(state, { isBusy: false, bump: null });
    sync();
  };

  const select = (id: string | null) => {
    state.selected = id;
    sync();
  };

  const done = (planStep: PlanStep, berthAt: THREE.Vector3 | null) => {
    const { par, count } = planStep;
    const moor = state.moor[planStep.side];
    state.wasted += Math.max(0, state.moves - par);
    const vars = sideVars(labels, spec, planStep.side);
    if (count !== undefined) return void finish(fill(handDone, { ...vars, n: count }), null, berthAt, 2.6);
    const empty = emptyBerths(moor, fleetOf(spec, berthIsle(planStep.side)).items);
    const tail = empty.length > 0 ? fill(planEmpty, { ...vars, list: map(empty, name).join(", ") }) : fill(planFull, vars);
    void finish(`${fill(labels.planDone, vars)} ${tail}`, null, berthAt, 2.6);
  };

  const recall = (planStep: PlanStep, id: string) => {
    state.moor = { ...state.moor, [planStep.side]: omit(state.moor[planStep.side], id) };
    state.moves += 1;
    state.selected = null;
    toast(fill(labels.recall, { boat: name(id) }), "info");
    sync();
  };

  const clickBoat = (planStep: PlanStep, isle: Isle, id: string) => {
    if (isle !== sourceIsle(planStep.side)) return toast(fill(notTurn, sideVars(labels, spec, planStep.side)), "info");
    if (state.selected === id) return state.moor[planStep.side][id] !== undefined ? recall(planStep, id) : select(null);
    select(id);
  };

  const clickBerth = (planStep: PlanStep, isle: Isle, berth: string) => {
    const vars = sideVars(labels, spec, planStep.side);
    if (isle !== berthIsle(planStep.side)) return toast(fill(wrongIsle, vars), "info");
    const moor = state.moor[planStep.side];
    const sel = state.selected;
    const mine = find(Object.keys(moor), (key) => moor[key] === berth && key !== sel);
    if (sel === null) return mine !== undefined ? select(mine) : toast(fill(pickBoat, vars), "info");
    if (moor[sel] === berth) return recall(planStep, sel);
    const where = at(isle, berth);
    if (mine !== undefined) {
      void bump(sel, berth);
      const text = fill(collide, { berth: name(berth), other: name(mine), boat: name(sel) });
      return mistake(text, { a: isle === "a" ? [berth] : [], b: isle === "b" ? [berth] : [], tone: "bad" }, where);
    }
    if (!fits(spec, planStep.side, sel, berth)) {
      state.moves += 1;
      void bump(sel, berth);
      return toast(fill(tooShort, { boat: name(sel), berth: name(berth) }), "info");
    }
    state.moor = { ...state.moor, [planStep.side]: { ...moor, [sel]: berth } };
    state.moves += 1;
    state.selected = null;
    const flash = { a: isle === "a" ? [berth] : [], b: isle === "b" ? [berth] : [], tone: "good" as const };
    if (planDone(state.moor[planStep.side], needed(spec, planStep))) return done(planStep, where);
    good(where, floatOk, flash);
  };

  const claim = (planStep: PlanStep) => {
    const vars = { ...sideVars(labels, spec, planStep.side), n: fleetOf(spec, sourceIsle(planStep.side)).items.length, m: fleetOf(spec, berthIsle(planStep.side)).items.length };
    if (planPossible(spec, planStep.side)) return mistake(fill(claimPlanWrong, vars), null, null);
    void finish(fill(claimPlanRight, vars), null, null, 2.6);
  };

  const guard = <T extends unknown[]>(action: (planStep: PlanStep, ...args: T) => void) => (...args: T) => {
    const step = flow.step();
    if (!idle() || step.kind !== "plan") return;
    action(step, ...args);
  };

  return { clickBoat: guard(clickBoat), clickBerth: guard(clickBerth), claim: guard(claim) };
}

export type Berthing = ReturnType<typeof createBerthing>;
