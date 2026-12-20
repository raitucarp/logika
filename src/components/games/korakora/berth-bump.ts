import * as THREE from "three";
import { map } from "lodash-es";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { mooredZ } from "./harbour";
import { berthIsle, emptyBerths, fleetOf } from "./rules";
import type { Scene } from "./scene";
import { slotOf } from "./slots";
import type { SessionState } from "./state";
import { fill, sideVariables } from "./text";
import type { Isle, Labels, PlanStep, Specification } from "./types";

export interface BerthBumpContext {
  scene: Scene;
  specification: Specification;
  state: SessionState;
  synchronize: Flow["synchronize"];
  tween: Tweener;
  labels: Labels;
  finish: Flow["finish"];
  handDone: Labels["handDone"];
  planEmpty: Labels["planEmpty"];
  name: (id: string) => string;
  planFull: Labels["planFull"];
}

export const createBerthBump = ({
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
}: BerthBumpContext) => {
  const at = (isle: Isle, id: string) => {
    const { plan } = scene.layer;
    const slot = slotOf(fleetOf(specification, isle), id) - state.offset;
    return plan ? new THREE.Vector3(plan.slotX(slot), 0, mooredZ(isle, plan, 2)) : null;
  };

  const bump = async (boat: string, berth: string) => {
    Object.assign(state, { isBusy: true, bump: { boat, berth } });
    synchronize();
    await tween.wait(0.8);
    Object.assign(state, { isBusy: false, bump: null });
    synchronize();
  };

  const done = (planStep: PlanStep, berthAt: THREE.Vector3 | null) => {
    const { targetMoves, count } = planStep;
    const moor = state.moor[planStep.side];
    state.wasted += Math.max(0, state.moves - targetMoves);
    const variables = sideVariables(labels, specification, planStep.side);
    if (count !== undefined) return void finish(fill(handDone, { ...variables, n: count }), null, berthAt, 2.6);
    const empty = emptyBerths(moor, fleetOf(specification, berthIsle(planStep.side)).items);
    const tail =
      empty.length > 0
        ? fill(planEmpty, { ...variables, list: map(empty, name).join(", ") })
        : fill(planFull, variables);
    void finish(`${fill(labels.planDone, variables)} ${tail}`, null, berthAt, 2.6);
  };

  return { at, bump, done };
};
