import { constant, includes, indexOf } from "lodash-es";
import { match } from "ts-pattern";
import type { BoatLook } from "./boat";
import { keyOf, type Pose } from "./fleet";
import { mooredZ } from "./harbour";
import { fleetOf, sideFrom, sizeOf } from "./rules";
import type { Scene } from "./scene";
import { inWindow, slotOf } from "./slots";
import type { SessionState } from "./state";
import { fill, say } from "./text";
import type { Isle, Labels, Specification } from "./types";

export interface BoatViewContext {
  layer: Scene["layer"];
  activeIsle: (state: SessionState) => Isle | null;
  specification: Specification;
  lostTag: Labels["lostTag"];
  labels: Labels;
  other: (isle: Isle) => Isle;
  farTag: Labels["farTag"];
}

export const createBoatView = ({
  layer,
  activeIsle,
  specification,
  lostTag,
  labels,
  other,
  farTag,
}: BoatViewContext) => {
  const synchronizeBoat = (isle: Isle, id: string, state: SessionState, crowd: string[]) => {
    const { plan, fleet } = layer;
    if (!plan || !fleet) return;
    const key = keyOf(isle, id);
    const side = sideFrom(isle);
    const to = state.bump?.boat === id && activeIsle(state) === isle ? state.bump.berth : state.moor[side][id];
    const isLost = includes(state.lost[side], id);
    const home = slotOf(fleetOf(specification, isle), id);
    const waitZ = isle === "first" ? plan.firstWaitZ : plan.secondWaitZ;
    const homeX = inWindow(home, state.offset, plan.visibleSlots) ? plan.slotX(home - state.offset) : null;
    const isActive = activeIsle(state) === isle;
    const isLostOrCrowded = () => isLost || (to !== undefined && includes(crowd, to));
    const checkActiveOrToOrMissingActiveIsle = () => isActive || to !== undefined || activeIsle(state) === null;
    const look: BoatLook = match(to)
      .returnType<BoatLook>()
      .when(isLostOrCrowded, constant("bad"))
      .when(constant(state.selected === id && isActive), constant("selected"))
      .when(checkActiveOrToOrMissingActiveIsle, constant("idle"))
      .otherwise(constant("dim"));
    fleet.setText(key, isLost ? fill(lostTag, { from: say(labels, id) }) : say(labels, id));
    if (to === undefined) {
      fleet.setTag(key, null, 0, 0);
      return fleet.setPose(key, homeX === null ? null : { x: homeX, z: waitZ, look });
    }
    const berth = slotOf(fleetOf(specification, other(isle)), to);
    const size = sizeOf(fleetOf(specification, isle), id);
    const isNear = berth >= 0 && inWindow(berth, state.offset, plan.visibleSlots);
    const tag = isNear || homeX === null ? null : fill(farTag, { from: say(labels, id), to: say(labels, to) });
    fleet.setTag(key, tag, homeX ?? 0, waitZ);
    if (isNear) {
      const isMooredAtBerth = (key: string) => state.moor[side][key] === to;
      const mates = Object.keys(state.moor[side]).filter(isMooredAtBerth);
      const shift = mates.length > 1 ? (indexOf(mates, id) - (mates.length - 1) / 2) * 0.34 : 0;
      return fleet.setPose(key, {
        x: plan.slotX(berth - state.offset) + shift,
        z: mooredZ(other(isle), plan, size),
        look,
      });
    }
    const exit: Pose | null =
      homeX === null ? null : { x: plan.half + 1.6, z: mooredZ(other(isle), plan, size), look, isExit: true };
    fleet.setPose(key, exit);
  };

  return { synchronizeBoat };
};
