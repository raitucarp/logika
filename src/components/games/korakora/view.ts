import { includes, indexOf } from "lodash-es";
import { match } from "ts-pattern";
import type { BoatLook } from "./boat";
import { keyOf, type Pose } from "./fleet";
import { mooredZ } from "./harbour";
import { crowded, fits, fleetOf, lengthOf, sideFrom, sizeOf, sourceIsle } from "./rules";
import type { Scene } from "./scene";
import { atSlot, inWindow, slotOf, totalSlots } from "./slots";
import type { SessionState } from "./state";
import { fill, say } from "./text";
import type { Isle, Labels, Spec } from "./types";

/**
 * Keeps the strait in step with the session state: berth names, lengths and
 * fit hints in the window, flash rings, every boat's pose (waiting, moored,
 * gone beyond the drawn quay, bumping), tags, ghost hulls, plaques, page
 * buttons and the hover ring.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const { dots, lostTag, farTag } = labels;
  const { steps, a, b } = spec;
  const { palette, layer, showStep } = scene;
  const other = (isle: Isle): Isle => (isle === "a" ? "b" : "a");
  const activeIsle = (state: SessionState): Isle | null => {
    const step = steps[state.step];
    return step && (step.kind === "plan" || step.kind === "rule") && !state.isDone ? sourceIsle(step.side) : null;
  };

  const syncHarbour = (isle: Isle, state: SessionState) => {
    const { plan } = layer;
    const fleet = fleetOf(spec, isle);
    const sel = state.selected !== null && activeIsle(state) === other(isle) ? state.selected : null;
    const side = sideFrom(other(isle));
    layer.harbours?.[isle].slots.forEach(({ setBerth, setRing }, index) => {
      const at = atSlot(fleet, state.offset + index);
      if (at === "ghost" || at === null) return setBerth(null, dots, 3, at === "ghost" ? "ghost" : "plain");
      const fitLook = sel !== null && fits(spec, side, sel, at.id) ? "fit" : "nofit";
      const look = sel === null ? "plain" : fitLook;
      setBerth(at.id, say(labels, at.id), lengthOf(fleet, at.id), look);
      const isLit = state.flash && includes(state.flash[isle], at.id);
      setRing(match(isLit)
        .returnType<string | null>()
        .when(() => isLit, () => state.flash?.tone === "bad" ? palette.soga : palette.sage)
        .otherwise(() => null));
    });
    if (plan) layer.harbours?.[isle].slots.forEach((_, index) => {
      const isGhost = atSlot(fleet, state.offset + index) === "ghost";
      layer.fleet?.setGhost(isle, index, isGhost ? plan.slotX(index) : null, isle === "a" ? plan.waitA : plan.waitB);
    });
  };

  const syncBoat = (isle: Isle, id: string, state: SessionState, crowd: string[]) => {
    const { plan, fleet } = layer;
    if (!plan || !fleet) return;
    const key = keyOf(isle, id);
    const side = sideFrom(isle);
    const to = state.bump?.boat === id && activeIsle(state) === isle ? state.bump.berth : state.moor[side][id];
    const isLost = includes(state.lost[side], id);
    const home = slotOf(fleetOf(spec, isle), id);
    const waitZ = isle === "a" ? plan.waitA : plan.waitB;
    const homeX = inWindow(home, state.offset, plan.W) ? plan.slotX(home - state.offset) : null;
    const isActive = activeIsle(state) === isle;
    const look: BoatLook = match(to)
      .returnType<BoatLook>()
      .when(() => isLost || (to !== undefined && includes(crowd, to)), () => "bad")
      .when(() => state.selected === id && isActive, () => "selected")
      .when(() => isActive || to !== undefined || activeIsle(state) === null, () => "idle")
      .otherwise(() => "dim");
    fleet.setText(key, isLost ? fill(lostTag, { from: say(labels, id) }) : say(labels, id));
    if (to === undefined) {
      fleet.setTag(key, null, 0, 0);
      return fleet.setPose(key, homeX === null ? null : { x: homeX, z: waitZ, look });
    }
    const berth = slotOf(fleetOf(spec, other(isle)), to);
    const size = sizeOf(fleetOf(spec, isle), id);
    const isNear = berth >= 0 && inWindow(berth, state.offset, plan.W);
    const tag = isNear || homeX === null ? null : fill(farTag, { from: say(labels, id), to: say(labels, to) });
    fleet.setTag(key, tag, homeX ?? 0, waitZ);
    if (isNear) {
      const mates = Object.keys(state.moor[side]).filter((key) => state.moor[side][key] === to);
      const shift = mates.length > 1 ? (indexOf(mates, id) - (mates.length - 1) / 2) * 0.34 : 0;
      return fleet.setPose(key, { x: plan.slotX(berth - state.offset) + shift, z: mooredZ(other(isle), plan, size), look });
    }
    const exit: Pose | null = homeX === null ? null : { x: plan.half + 1.6, z: mooredZ(other(isle), plan, size), look, isExit: true };
    fleet.setPose(key, exit);
  };

  const syncMarkers = (state: SessionState) => {
    const { plan } = layer;
    const target = state.isDone ? null : state.hover;
    const position = (() => {
      if (!target || !plan) return null;
      if (target.boat) return layer.fleet?.boats.get(keyOf(target.boat.isle, target.boat.id))?.group.position ?? null;
      if (target.berth) {
        const s = slotOf(fleetOf(spec, target.berth.isle), target.berth.id) - state.offset;
        return { x: plan.slotX(s), z: mooredZ(target.berth.isle, plan, 2) };
      }
      if (target.plaque) return layer.plaques?.plaques.find(({ id }) => id === target.plaque)?.group.position ?? null;
      return target.page ? { x: target.page * plan.pageX, z: plan.pageZ } : null;
    })();
    scene.hover.visible = !!position;
    if (position) scene.hover.position.set(position.x, 0.05, position.z);
    layer.plaques?.plaques.forEach(({ id, setLook }) => {
      const card = id.startsWith("card:") ? Number(id.slice(5)) : -1;
      const restingLook = target?.plaque === id ? "hot" : "plain";
      setLook(includes(state.tried, card) ? "used" : restingLook);
    });
  };

  const sync = (state: SessionState) => {
    const { plan } = layer;
    if (!plan) return;
    if (layer.step !== state.step) showStep(state.step);
    syncHarbour("a", state);
    syncHarbour("b", state);
    const crowd = { a: crowded(state.moor.ab), b: crowded(state.moor.ba) };
    a.items.forEach((id) => syncBoat("a", id, state, crowd.a));
    b.items.forEach((id) => syncBoat("b", id, state, crowd.b));
    layer.pages?.prev.setEnabled(state.offset > 0);
    layer.pages?.next.setEnabled(state.offset + plan.W < totalSlots(spec));
    syncMarkers(state);
  };

  return { sync, syncMarkers };
}

export type View = ReturnType<typeof createView>;
