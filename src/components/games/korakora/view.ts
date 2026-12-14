import { includes, indexOf } from "lodash-es";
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
  const { palette } = scene;
  const other = (isle: Isle): Isle => (isle === "a" ? "b" : "a");
  const activeIsle = (state: SessionState): Isle | null => {
    const step = spec.steps[state.step];
    return step && (step.kind === "plan" || step.kind === "rule") && !state.done ? sourceIsle(step.side) : null;
  };

  const syncHarbour = (isle: Isle, state: SessionState) => {
    const plan = scene.layer.plan;
    const fleet = fleetOf(spec, isle);
    const sel = state.selected !== null && activeIsle(state) === other(isle) ? state.selected : null;
    const side = sideFrom(other(isle));
    scene.layer.harbours?.[isle].slots.forEach((slot, i) => {
      const at = atSlot(fleet, state.offset + i);
      if (at === "ghost" || at === null) return slot.setBerth(null, labels.dots, 3, at === "ghost" ? "ghost" : "plain");
      const look = sel === null ? "plain" : fits(spec, side, sel, at.id) ? "fit" : "nofit";
      slot.setBerth(at.id, say(labels, at.id), lengthOf(fleet, at.id), look);
      const lit = state.flash && includes(state.flash[isle], at.id);
      slot.setRing(lit ? (state.flash?.tone === "bad" ? palette.soga : palette.sage) : null);
    });
    if (plan) scene.layer.harbours?.[isle].slots.forEach((_, i) => {
      const ghost = atSlot(fleet, state.offset + i) === "ghost";
      scene.layer.fleet?.setGhost(isle, i, ghost ? plan.slotX(i) : null, isle === "a" ? plan.waitA : plan.waitB);
    });
  };

  const syncBoat = (isle: Isle, id: string, state: SessionState, crowd: string[]) => {
    const plan = scene.layer.plan;
    const fleet = scene.layer.fleet;
    if (!plan || !fleet) return;
    const key = keyOf(isle, id);
    const side = sideFrom(isle);
    const to = state.bump?.boat === id && activeIsle(state) === isle ? state.bump.berth : state.moor[side][id];
    const lost = includes(state.lost[side], id);
    const home = slotOf(fleetOf(spec, isle), id);
    const waitZ = isle === "a" ? plan.waitA : plan.waitB;
    const homeX = inWindow(home, state.offset, plan.W) ? plan.slotX(home - state.offset) : null;
    const active = activeIsle(state) === isle;
    const look: BoatLook = lost || (to !== undefined && includes(crowd, to)) ? "bad" : state.selected === id && active ? "selected" : active || to !== undefined || activeIsle(state) === null ? "idle" : "dim";
    fleet.setText(key, lost ? fill(labels.lostTag, { from: say(labels, id) }) : say(labels, id));
    if (to === undefined) {
      fleet.setTag(key, null, 0, 0);
      return fleet.setPose(key, homeX === null ? null : { x: homeX, z: waitZ, look });
    }
    const berth = slotOf(fleetOf(spec, other(isle)), to);
    const size = sizeOf(fleetOf(spec, isle), id);
    const near = berth >= 0 && inWindow(berth, state.offset, plan.W);
    const tag = near || homeX === null ? null : fill(labels.farTag, { from: say(labels, id), to: say(labels, to) });
    fleet.setTag(key, tag, homeX ?? 0, waitZ);
    if (near) {
      const mates = Object.keys(state.moor[side]).filter((x) => state.moor[side][x] === to);
      const shift = mates.length > 1 ? (indexOf(mates, id) - (mates.length - 1) / 2) * 0.34 : 0;
      return fleet.setPose(key, { x: plan.slotX(berth - state.offset) + shift, z: mooredZ(other(isle), plan, size), look });
    }
    const exit: Pose | null = homeX === null ? null : { x: plan.half + 1.6, z: mooredZ(other(isle), plan, size), look, exit: true };
    fleet.setPose(key, exit);
  };

  const syncMarkers = (state: SessionState) => {
    const plan = scene.layer.plan;
    const h = state.done ? null : state.hover;
    const pos = (() => {
      if (!h || !plan) return null;
      if (h.boat) return scene.layer.fleet?.boats.get(keyOf(h.boat.isle, h.boat.id))?.group.position ?? null;
      if (h.berth) {
        const s = slotOf(fleetOf(spec, h.berth.isle), h.berth.id) - state.offset;
        return { x: plan.slotX(s), z: mooredZ(h.berth.isle, plan, 2) };
      }
      if (h.plaque) return scene.layer.plaques?.plaques.find((p) => p.id === h.plaque)?.group.position ?? null;
      return h.page ? { x: h.page * plan.pageX, z: plan.pageZ } : null;
    })();
    scene.hover.visible = !!pos;
    if (pos) scene.hover.position.set(pos.x, 0.05, pos.z);
    scene.layer.plaques?.plaques.forEach((p) => {
      const card = p.id.startsWith("card:") ? Number(p.id.slice(5)) : -1;
      p.setLook(includes(state.tried, card) ? "used" : h?.plaque === p.id ? "hot" : "plain");
    });
  };

  const sync = (state: SessionState) => {
    const plan = scene.layer.plan;
    if (!plan) return;
    if (scene.layer.step !== state.step) scene.showStep(state.step);
    syncHarbour("a", state);
    syncHarbour("b", state);
    const crowd = { a: crowded(state.moor.ab), b: crowded(state.moor.ba) };
    spec.a.items.forEach((id) => syncBoat("a", id, state, crowd.a));
    spec.b.items.forEach((id) => syncBoat("b", id, state, crowd.b));
    scene.layer.pages?.prev.setEnabled(state.offset > 0);
    scene.layer.pages?.next.setEnabled(state.offset + plan.W < totalSlots(spec));
    syncMarkers(state);
  };

  return { sync, syncMarkers };
}

export type View = ReturnType<typeof createView>;
