import { constant, findIndex, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CrateLook } from "./boat";
import type { PadLook } from "./desk";
import { SLOT_KEYS } from "./law-keys";
import { DECK_Y } from "./plan-sizes";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { boatOf, cargoTexts, lawSign, memberText, resultLines, slotSign } from "./text";
import type { Labels, Specification } from "./types";
import type { PlaqueLook } from "./plaques";

interface RefreshPlaqueLookInput {
  id: string;
  setLook: (look: PlaqueLook) => void;
}

const isMissingSlot = (slot: string | null) => slot === null;

/**
 * Keeps the beach in step with the session state: the law board, the slot
 * signs and their looks (the next slot glows), the crates already put in a
 * slot, Indah's slate, the planks Haruna turned down, and the hover ring.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { layer, showStep } = scene;
  const { steps } = specification;
  const stepOf = ({ step }: SessionState) => steps[step] ?? steps[0];

  /** The slot the next crate goes to (the cursor, or the first empty one). */
  const nextSlot = (state: SessionState) => {
    const slotCount = SLOT_KEYS[stepOf(state).law].length;
    const empty = findIndex(state.slots.slice(0, slotCount), isMissingSlot);
    return empty >= 0 ? empty : Math.min(state.cursor, slotCount - 1);
  };

  const synchronizeMarkers = (state: SessionState) => {
    const { plan } = layer;
    const target = state.isDone ? null : state.hover;
    const step = stepOf(state);
    const slotCount = SLOT_KEYS[step.law].length;
    const boat = boatOf(specification, step);
    const used = state.slots.slice(0, slotCount);
    const refreshCrateLook = (member: string, index: number) => {
      const isTargetCargo = () => target?.cargo === index;
      const isFlashCargo = () => state.flash?.cargo === index;
      const isInUsed = () => includes(used, member);
      const look: CrateLook = match(index)
        .returnType<CrateLook>()
        .when(isTargetCargo, constant("hot"))
        .when(isFlashCargo, constant("lit"))
        .when(isInUsed, constant("used"))
        .otherwise(constant("plain"));
      layer.boat?.setLook(index, look);
    };
    boat.cargo.forEach(refreshCrateLook);
    const next = state.isDone || state.isBusy ? -1 : nextSlot(state);
    const choosePadLook = (_: string, index: number) => {
      const isTargetSlot = () => target?.slot === index;
      const isFlashSlot = () => state.flash?.slot === index;
      return match(index)
        .returnType<"plain" | "hot" | "next" | "lit">()
        .when(isTargetSlot, constant("hot"))
        .when(isFlashSlot, constant("lit"))
        .when(constant(index === next), constant("next"))
        .otherwise(constant("plain"));
    };
    const looks: PadLook[] = map(SLOT_KEYS[step.law], choosePadLook);
    const writeSlotSign = (key: string, index: number) =>
      slotSign(labels, key, state.slots[index] ? memberText(boat, state.slots[index] ?? "") : null);
    layer.desk?.setPads(map(SLOT_KEYS[step.law], writeSlotSign), looks);
    const refreshPlaqueLook = ({ id, setLook }: RefreshPlaqueLookInput) => {
      const card = id.startsWith("card:") ? Number(id.slice(5)) : -1;
      const restingLook = target?.plaque === id ? "hot" : "plain";
      setLook(includes(state.tried, card) ? "used" : restingLook);
    };
    layer.plaques?.plaques.forEach(refreshPlaqueLook);
    const position = (() => {
      if (!plan || !target) return null;
      if (target.cargo !== undefined) {
        const cells = cargoTexts(labels, boat).length;
        const at = plan.cellAt(boat.more === "both" ? target.cargo + 1 : target.cargo, cells);
        return { x: plan.centerX1 + at.x, y: DECK_Y + 0.02, z: plan.zBoat + at.z };
      }
      if (target.slot !== undefined) {
        const at = layer.desk?.padAt(target.slot);
        return at ? { x: at.x, y: 0.1, z: at.z } : null;
      }
      return null;
    })();
    scene.hover.visible = !!position;
    if (position) scene.hover.position.set(position.x, position.y, position.z);
  };

  const synchronize = (state: SessionState) => {
    if (!layer.plan) return;
    if (layer.step !== state.step) showStep(state.step);
    const step = stepOf(state);
    layer.desk?.setLaw(lawSign(labels, specification, step));
    const boat = boatOf(specification, step);
    layer.desk?.setLines(state.result ? resultLines(labels, boat, step.law, state.result, step) : null);
    synchronizeMarkers(state);
  };

  return { synchronize, synchronizeMarkers, nextSlot };
}

export type View = ReturnType<typeof createView>;
