import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import { keyOf } from "./fleet";
import { mooredZ } from "./harbour";
import { crowded, fits, fleetOf, lengthOf, sideFrom, sourceIsle } from "./rules";
import type { Scene } from "./scene";
import { atSlot, slotOf, totalSlots } from "./slots";
import type { SessionState } from "./state";
import { say } from "./text";
import type { Isle, Labels, Specification } from "./types";
import type { BerthLook } from "./harbour";
import type * as THREE from "three";
import type { PlaqueLook } from "./plaques";
import { createBoatView } from "./boat-view";

interface SynchronizeBerthSlotInput {
  setBerth: (id: string | null, text: string, length: number, look: BerthLook) => void;
  setRing: (color: string | null) => void;
}

interface SynchronizeGhostSlotInput {
  group: THREE.Group;
  setBerth: (id: string | null, text: string, length: number, look: BerthLook) => void;
  setRing: (color: string | null) => void;
}

interface IsTargetedPlaqueInput {
  id: string;
}

interface SynchronizePlaqueLookInput {
  id: string;
  setLook: (look: PlaqueLook) => void;
}

/**
 * Keeps the strait in step with the session state: berth names, lengths and
 * fit hints in the window, flash rings, every boat's pose (waiting, moored,
 * gone beyond the drawn quay, bumping), tags, ghost hulls, plaques, page
 * buttons and the hover ring.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { dots, lostTag, farTag } = labels;
  const { steps, first, second } = specification;
  const { palette, layer, showStep } = scene;
  const other = (isle: Isle): Isle => (isle === "first" ? "second" : "first");
  const activeIsle = (state: SessionState): Isle | null => {
    const step = steps[state.step];
    return step && (step.kind === "plan" || step.kind === "rule") && !state.isDone ? sourceIsle(step.side) : null;
  };

  const synchronizeHarbour = (isle: Isle, state: SessionState) => {
    const { plan } = layer;
    const fleet = fleetOf(specification, isle);
    const selected = state.selected !== null && activeIsle(state) === other(isle) ? state.selected : null;
    const side = sideFrom(other(isle));
    const synchronizeBerthSlot = ({ setBerth, setRing }: SynchronizeBerthSlotInput, index: number) => {
      const at = atSlot(fleet, state.offset + index);
      if (at === "ghost" || at === null) return setBerth(null, dots, 3, at === "ghost" ? "ghost" : "plain");
      const fitLook = selected !== null && fits(specification, side, selected, at.id) ? "fit" : "nofit";
      const look = selected === null ? "plain" : fitLook;
      setBerth(at.id, say(labels, at.id), lengthOf(fleet, at.id), look);
      const isLit = state.flash && includes(state.flash[isle], at.id);
      const whenLit = () => (state.flash?.tone === "bad" ? palette.soga : palette.sage);
      setRing(match(isLit).returnType<string | null>().when(constant(isLit), whenLit).otherwise(constant(null)));
    };
    layer.harbours?.[isle].slots.forEach(synchronizeBerthSlot);
    if (plan) {
      const synchronizeGhostSlot = (_: SynchronizeGhostSlotInput, index: number) => {
        const isGhost = atSlot(fleet, state.offset + index) === "ghost";
        layer.fleet?.setGhost(
          isle,
          index,
          isGhost ? plan.slotX(index) : null,
          isle === "first" ? plan.firstWaitZ : plan.secondWaitZ
        );
      };
      layer.harbours?.[isle].slots.forEach(synchronizeGhostSlot);
    }
  };
  const { synchronizeBoat } = createBoatView({ layer, activeIsle, specification, lostTag, labels, other, farTag });

  const synchronizeMarkers = (state: SessionState) => {
    const { plan } = layer;
    const target = state.isDone ? null : state.hover;
    const position = (() => {
      if (!target || !plan) return null;
      if (target.boat) return layer.fleet?.boats.get(keyOf(target.boat.isle, target.boat.id))?.group.position ?? null;
      if (target.berth) {
        const slot = slotOf(fleetOf(specification, target.berth.isle), target.berth.id) - state.offset;
        return { x: plan.slotX(slot), z: mooredZ(target.berth.isle, plan, 2) };
      }
      if (target.plaque) {
        const isTargetedPlaque = ({ id }: IsTargetedPlaqueInput) => id === target.plaque;
        return layer.plaques?.plaques.find(isTargetedPlaque)?.group.position ?? null;
      }
      return target.page ? { x: target.page * plan.pageX, z: plan.pageZ } : null;
    })();
    scene.hover.visible = !!position;
    if (position) scene.hover.position.set(position.x, 0.05, position.z);
    const synchronizePlaqueLook = ({ id, setLook }: SynchronizePlaqueLookInput) => {
      const card = id.startsWith("card:") ? Number(id.slice(5)) : -1;
      const restingLook = target?.plaque === id ? "hot" : "plain";
      setLook(includes(state.tried, card) ? "used" : restingLook);
    };
    layer.plaques?.plaques.forEach(synchronizePlaqueLook);
  };

  const synchronize = (state: SessionState) => {
    const { plan } = layer;
    if (!plan) return;
    if (layer.step !== state.step) showStep(state.step);
    synchronizeHarbour("first", state);
    synchronizeHarbour("second", state);
    const crowd = { first: crowded(state.moor.ab), second: crowded(state.moor.ba) };
    const synchronizeFirstBoat = (id: string) => synchronizeBoat("first", id, state, crowd.first);
    first.items.forEach(synchronizeFirstBoat);
    const synchronizeSecondBoat = (id: string) => synchronizeBoat("second", id, state, crowd.second);
    second.items.forEach(synchronizeSecondBoat);
    layer.pages?.previous.setEnabled(state.offset > 0);
    layer.pages?.next.setEnabled(state.offset + plan.visibleSlots < totalSlots(specification));
    synchronizeMarkers(state);
  };

  return { synchronize, synchronizeMarkers };
}

export type View = ReturnType<typeof createView>;
