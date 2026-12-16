import { findIndex, includes, map } from "lodash-es";
import type { CrateLook } from "./boat";
import type { PadLook } from "./desk";
import { SLOT_KEYS } from "./laws";
import { DECK_Y } from "./plan";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { boatOf, cargoTexts, lawSign, memberText, resultLines, slotSign } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Keeps the beach in step with the session state: the law board, the slot
 * signs and their looks (the next slot glows), the crates already put in a
 * slot, Indah's slate, the planks Haruna turned down, and the hover ring.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const stepOf = (state: SessionState) => spec.steps[state.step] ?? spec.steps[0];

  /** The slot the next crate goes to (the cursor, or the first empty one). */
  const nextSlot = (state: SessionState) => {
    const n = SLOT_KEYS[stepOf(state).law].length;
    const empty = findIndex(state.slots.slice(0, n), (s) => s === null);
    return empty >= 0 ? empty : Math.min(state.cursor, n - 1);
  };

  const syncMarkers = (state: SessionState) => {
    const plan = scene.layer.plan;
    const h = state.done ? null : state.hover;
    const step = stepOf(state);
    const n = SLOT_KEYS[step.law].length;
    const boat = boatOf(spec, step);
    const used = state.slots.slice(0, n);
    boat.cargo.forEach((c, i) => {
      const look: CrateLook = h?.cargo === i ? "hot" : state.flash?.cargo === i ? "lit" : includes(used, c) ? "used" : "plain";
      scene.layer.boat?.setLook(i, look);
    });
    const next = state.done || state.busy ? -1 : nextSlot(state);
    const looks: PadLook[] = map(SLOT_KEYS[step.law], (_, i) => (h?.slot === i ? "hot" : state.flash?.slot === i ? "lit" : i === next ? "next" : "plain"));
    scene.layer.desk?.setPads(map(SLOT_KEYS[step.law], (key, i) => slotSign(labels, key, state.slots[i] ? memberText(boat, state.slots[i] ?? "") : null)), looks);
    scene.layer.plaques?.plaques.forEach((p) => {
      const card = p.id.startsWith("card:") ? Number(p.id.slice(5)) : -1;
      p.setLook(includes(state.tried, card) ? "used" : h?.plaque === p.id ? "hot" : "plain");
    });
    const pos = (() => {
      if (!plan || !h) return null;
      if (h.cargo !== undefined) {
        const cells = cargoTexts(labels, boat).length;
        const at = plan.cellAt(boat.more === "both" ? h.cargo + 1 : h.cargo, cells);
        return { x: plan.cx1 + at.x, y: DECK_Y + 0.02, z: plan.zBoat + at.z };
      }
      if (h.slot !== undefined) {
        const at = scene.layer.desk?.padAt(h.slot);
        return at ? { x: at.x, y: 0.1, z: at.z } : null;
      }
      return null;
    })();
    scene.hover.visible = !!pos;
    if (pos) scene.hover.position.set(pos.x, pos.y, pos.z);
  };

  const sync = (state: SessionState) => {
    if (!scene.layer.plan) return;
    if (scene.layer.step !== state.step) scene.showStep(state.step);
    const step = stepOf(state);
    scene.layer.desk?.setLaw(lawSign(labels, spec, step));
    const boat = boatOf(spec, step);
    scene.layer.desk?.setLines(state.result ? resultLines(labels, boat, step.law, state.result, step) : null);
    syncMarkers(state);
  };

  return { sync, syncMarkers, nextSlot };
}

export type View = ReturnType<typeof createView>;
