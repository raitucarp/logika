import { findIndex, includes, map } from "lodash-es";
import { match } from "ts-pattern";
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
  const { layer, showStep } = scene;
  const { steps } = spec;
  const stepOf = ({ step }: SessionState) => steps[step] ?? steps[0];

  /** The slot the next crate goes to (the cursor, or the first empty one). */
  const nextSlot = (state: SessionState) => {
    const n = SLOT_KEYS[stepOf(state).law].length;
    const empty = findIndex(state.slots.slice(0, n), (slot) => slot === null);
    return empty >= 0 ? empty : Math.min(state.cursor, n - 1);
  };

  const syncMarkers = (state: SessionState) => {
    const { plan } = layer;
    const target = state.isDone ? null : state.hover;
    const step = stepOf(state);
    const n = SLOT_KEYS[step.law].length;
    const boat = boatOf(spec, step);
    const used = state.slots.slice(0, n);
    boat.cargo.forEach((c, index) => {
      const look: CrateLook = match(index)
        .returnType<CrateLook>()
        .when(() => target?.cargo === index, () => "hot")
        .when(() => state.flash?.cargo === index, () => "lit")
        .when(() => includes(used, c), () => "used")
        .otherwise(() => "plain");
      layer.boat?.setLook(index, look);
    });
    const next = state.isDone || state.isBusy ? -1 : nextSlot(state);
    const looks: PadLook[] = map(SLOT_KEYS[step.law], (_, index) => match(index)
      .returnType<"plain" | "hot" | "next" | "lit">()
      .when(() => target?.slot === index, () => "hot")
      .when(() => state.flash?.slot === index, () => "lit")
      .when(() => index === next, () => "next")
      .otherwise(() => "plain"));
    layer.desk?.setPads(map(SLOT_KEYS[step.law], (key, index) => slotSign(labels, key, state.slots[index] ? memberText(boat, state.slots[index] ?? "") : null)), looks);
    layer.plaques?.plaques.forEach(({ id, setLook }) => {
      const card = id.startsWith("card:") ? Number(id.slice(5)) : -1;
      const restingLook = target?.plaque === id ? "hot" : "plain";
      setLook(includes(state.tried, card) ? "used" : restingLook);
    });
    const pos = (() => {
      if (!plan || !target) return null;
      if (target.cargo !== undefined) {
        const cells = cargoTexts(labels, boat).length;
        const at = plan.cellAt(boat.more === "both" ? target.cargo + 1 : target.cargo, cells);
        return { x: plan.cx1 + at.x, y: DECK_Y + 0.02, z: plan.zBoat + at.z };
      }
      if (target.slot !== undefined) {
        const at = layer.desk?.padAt(target.slot);
        return at ? { x: at.x, y: 0.1, z: at.z } : null;
      }
      return null;
    })();
    scene.hover.visible = !!pos;
    if (pos) scene.hover.position.set(pos.x, pos.y, pos.z);
  };

  const sync = (state: SessionState) => {
    if (!layer.plan) return;
    if (layer.step !== state.step) showStep(state.step);
    const step = stepOf(state);
    layer.desk?.setLaw(lawSign(labels, spec, step));
    const boat = boatOf(spec, step);
    layer.desk?.setLines(state.result ? resultLines(labels, boat, step.law, state.result, step) : null);
    syncMarkers(state);
  };

  return { sync, syncMarkers, nextSlot };
}

export type View = ReturnType<typeof createView>;
