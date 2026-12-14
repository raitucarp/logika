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
  const { toast, mistake, good, finish, idle, sync } = flow;
  const name = (id: string) => say(labels, id);
  const at = (isle: Isle, id: string) => {
    const plan = scene.layer.plan;
    const s = slotOf(fleetOf(spec, isle), id) - state.offset;
    return plan ? new THREE.Vector3(plan.slotX(s), 0, mooredZ(isle, plan, 2)) : null;
  };

  const bump = async (boat: string, berth: string) => {
    Object.assign(state, { busy: true, bump: { boat, berth } });
    sync();
    await tween.wait(0.8);
    Object.assign(state, { busy: false, bump: null });
    sync();
  };

  const select = (id: string | null) => {
    state.selected = id;
    sync();
  };

  const done = (s: PlanStep, berthAt: THREE.Vector3 | null) => {
    const moor = state.moor[s.side];
    state.wasted += Math.max(0, state.moves - s.par);
    const vars = sideVars(labels, spec, s.side);
    if (s.count !== undefined) return void finish(fill(labels.handDone, { ...vars, n: s.count }), null, berthAt, 2.6);
    const empty = emptyBerths(moor, fleetOf(spec, berthIsle(s.side)).items);
    const tail = empty.length > 0 ? fill(labels.planEmpty, { ...vars, list: map(empty, name).join(", ") }) : fill(labels.planFull, vars);
    void finish(`${fill(labels.planDone, vars)} ${tail}`, null, berthAt, 2.6);
  };

  const recall = (s: PlanStep, id: string) => {
    state.moor = { ...state.moor, [s.side]: omit(state.moor[s.side], id) };
    state.moves += 1;
    state.selected = null;
    toast(fill(labels.recall, { boat: name(id) }), "info");
    sync();
  };

  const clickBoat = (s: PlanStep, isle: Isle, id: string) => {
    if (isle !== sourceIsle(s.side)) return toast(fill(labels.notTurn, sideVars(labels, spec, s.side)), "info");
    if (state.selected === id) return state.moor[s.side][id] !== undefined ? recall(s, id) : select(null);
    select(id);
  };

  const clickBerth = (s: PlanStep, isle: Isle, berth: string) => {
    const vars = sideVars(labels, spec, s.side);
    if (isle !== berthIsle(s.side)) return toast(fill(labels.wrongIsle, vars), "info");
    const moor = state.moor[s.side];
    const sel = state.selected;
    const mine = find(Object.keys(moor), (x) => moor[x] === berth && x !== sel);
    if (sel === null) return mine !== undefined ? select(mine) : toast(fill(labels.pickBoat, vars), "info");
    if (moor[sel] === berth) return recall(s, sel);
    const where = at(isle, berth);
    if (mine !== undefined) {
      void bump(sel, berth);
      const text = fill(labels.collide, { berth: name(berth), other: name(mine), boat: name(sel) });
      return mistake(text, { a: isle === "a" ? [berth] : [], b: isle === "b" ? [berth] : [], tone: "bad" }, where);
    }
    if (!fits(spec, s.side, sel, berth)) {
      state.moves += 1;
      void bump(sel, berth);
      return toast(fill(labels.tooShort, { boat: name(sel), berth: name(berth) }), "info");
    }
    state.moor = { ...state.moor, [s.side]: { ...moor, [sel]: berth } };
    state.moves += 1;
    state.selected = null;
    const flash = { a: isle === "a" ? [berth] : [], b: isle === "b" ? [berth] : [], tone: "good" as const };
    if (planDone(state.moor[s.side], needed(spec, s))) return done(s, where);
    good(where, labels.floatOk, flash);
  };

  const claim = (s: PlanStep) => {
    const vars = { ...sideVars(labels, spec, s.side), n: fleetOf(spec, sourceIsle(s.side)).items.length, m: fleetOf(spec, berthIsle(s.side)).items.length };
    if (planPossible(spec, s.side)) return mistake(fill(labels.claimPlanWrong, vars), null, null);
    void finish(fill(labels.claimPlanRight, vars), null, null, 2.6);
  };

  const guard = <T extends unknown[]>(fn: (s: PlanStep, ...args: T) => void) => (...args: T) => {
    const s = flow.step();
    if (!idle() || s.kind !== "plan") return;
    fn(s, ...args);
  };

  return { clickBoat: guard(clickBoat), clickBerth: guard(clickBerth), claim: guard(claim) };
}

export type Berthing = ReturnType<typeof createBerthing>;
