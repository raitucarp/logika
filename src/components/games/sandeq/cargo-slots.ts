import { map } from "lodash-es";
import type { Flow } from "./flow";
import type { SessionState } from "./state";
import type { Labels } from "./types";
import type { View } from "./view";
import type { BoatSpecification } from "./types";

export interface CargoSlotsContext {
  idle: Flow["idle"];
  slotCount: () => number;
  toast: Flow["toast"];
  introReason: Labels["introReason"];
  view: View;
  state: SessionState;
  boat: () => BoatSpecification;
  synchronize: Flow["synchronize"];
}

export const createCargoSlots = ({
  idle,
  slotCount,
  toast,
  introReason,
  view,
  state,
  boat,
  synchronize,
}: CargoSlotsContext) => {
  const pickCargo = (index: number) => {
    if (!idle()) return;
    if (slotCount() === 0) return toast(introReason, "info");
    const at = view.nextSlot(state);
    const fillTargetSlot = (slot: string | null, slotIndex: number) =>
      slotIndex === at ? (boat().cargo[index] ?? null) : slot;
    state.slots = map(state.slots, fillTargetSlot);
    Object.assign(state, { cursor: (at + 1) % slotCount(), result: null, flash: { cargo: index } });
    synchronize();
  };

  const clearSlot = (otherIndex: number) => {
    if (!idle()) return;
    const emptyTappedSlot = (slot: string | null, index: number) => (index === otherIndex ? null : slot);
    state.slots = map(state.slots, emptyTappedSlot);
    Object.assign(state, { cursor: otherIndex, result: null, flash: { slot: otherIndex } });
    synchronize();
  };

  const clearAll = () => {
    if (!idle()) return;
    Object.assign(state, { slots: [null, null, null], cursor: 0, result: null, flash: null });
    synchronize();
  };

  return { pickCargo, clearSlot, clearAll };
};
